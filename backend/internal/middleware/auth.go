package middleware

import (
	"strings"
	"sync"

	"github.com/MicahParks/keyfunc/v3"
	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
	"github.com/minicrm/backend/internal/config"
)

const UserIDLocal = "userID"

var (
	jwksOnce sync.Once
	jwks     keyfunc.Keyfunc
	jwksErr  error
)

func initJWKS(cfg config.Config) {
	jwksOnce.Do(func() {
		base := strings.TrimRight(cfg.SupabaseURL, "/")
		if base == "" {
			jwksErr = jwt.ErrTokenMalformed
			return
		}
		jwks, jwksErr = keyfunc.NewDefault([]string{base + "/auth/v1/.well-known/jwks.json"})
	})
}

// Auth — проверка access token Supabase (JWKS или legacy JWT secret)
func Auth(cfg config.Config) fiber.Handler {
	initJWKS(cfg)

	return func(c *fiber.Ctx) error {
		header := c.Get("Authorization")
		if header == "" || !strings.HasPrefix(header, "Bearer ") {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "unauthorized"})
		}

		tokenStr := strings.TrimPrefix(header, "Bearer ")
		token, ok := parseSupabaseToken(tokenStr, cfg)
		if !ok {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "invalid token"})
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "invalid claims"})
		}

		sub, _ := claims["sub"].(string)
		if sub == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "missing sub"})
		}

		c.Locals(UserIDLocal, sub)
		return c.Next()
	}
}

func parseSupabaseToken(tokenStr string, cfg config.Config) (*jwt.Token, bool) {
	// 1) Новые проекты Supabase — асимметричные ключи через JWKS
	if cfg.SupabaseURL != "" && jwksErr == nil {
		if token, err := jwt.Parse(tokenStr, jwks.Keyfunc); err == nil && token.Valid {
			return token, true
		}
	}

	// 2) Legacy — HS256 + JWT Secret (НЕ sb_secret_ и не anon key)
	secret := strings.TrimSpace(cfg.SupabaseJWTSecret)
	if secret != "" && !strings.HasPrefix(secret, "sb_") {
		token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (any, error) {
			if t.Method.Alg() != jwt.SigningMethodHS256.Alg() {
				return nil, jwt.ErrTokenSignatureInvalid
			}
			return []byte(secret), nil
		}, jwt.WithValidMethods([]string{"HS256"}))
		if err == nil && token.Valid {
			return token, true
		}
	}

	return nil, false
}

func UserID(c *fiber.Ctx) string {
	id, _ := c.Locals(UserIDLocal).(string)
	return id
}
