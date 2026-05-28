package main

import (
	"log"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"github.com/minicrm/backend/internal/config"
	"github.com/minicrm/backend/internal/database"
	"github.com/minicrm/backend/internal/handlers"
	"github.com/minicrm/backend/internal/middleware"
)

func main() {
	cfg := config.Load()

	if cfg.DatabaseURL == "" {
		log.Fatal("заполни DATABASE_URL в .env (Supabase → Database → Connection string)")
	}
	if cfg.SupabaseURL == "" {
		log.Fatal("заполни SUPABASE_URL в .env (для проверки JWT через JWKS)")
	}

	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}

	app := fiber.New(fiber.Config{
		AppName: "FlowCRM API",
	})
	app.Use(recover.New())
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins:     cfg.CORSOrigin,
		AllowHeaders:     "Authorization, Content-Type",
		AllowMethods:     "GET,POST,PATCH,DELETE,OPTIONS",
		AllowCredentials: true,
	}))

	h := &handlers.Handler{DB: db, Cfg: cfg}
	h.Register(app, middleware.Auth(cfg))

	log.Printf("FlowCRM API (Fiber + GORM) → http://localhost:%s", cfg.Port)
	log.Fatal(app.Listen(":" + cfg.Port))
}
