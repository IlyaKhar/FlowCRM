package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/config"
	"github.com/minicrm/backend/internal/middleware"
	"gorm.io/gorm"
)

// Handler — HTTP-хендлеры CRM на Fiber
type Handler struct {
	DB  *gorm.DB
	Cfg config.Config
}

func (h *Handler) Register(app *fiber.App, auth fiber.Handler) {
	app.Get("/health", h.Health)

	api := app.Group("/api", auth)
	api.Get("/stats", h.Stats)
	api.Get("/profile", h.GetProfile)
	api.Patch("/profile", h.UpdateProfile)
	api.Post("/seed", h.Seed)

	api.Get("/leads", h.ListLeads)
	api.Post("/leads", h.CreateLead)
	api.Patch("/leads/:id", h.UpdateLead)
	api.Delete("/leads/:id", h.DeleteLead)

	api.Get("/clients", h.ListClients)
	api.Post("/clients", h.CreateClient)
	api.Patch("/clients/:id", h.UpdateClient)
	api.Delete("/clients/:id", h.DeleteClient)

	api.Get("/tasks", h.ListTasks)
	api.Post("/tasks", h.CreateTask)
	api.Patch("/tasks/:id", h.UpdateTask)
	api.Delete("/tasks/:id", h.DeleteTask)

	api.Get("/activities", h.ListActivities)
	api.Post("/activities", h.CreateActivity)
}

func (h *Handler) Health(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{
		"status":  "ok",
		"engine":  "fiber",
		"db":      "gorm",
		"supabase": h.Cfg.SupabaseURL != "",
	})
}

func userUUID(c *fiber.Ctx) (uuid.UUID, error) {
	return uuid.Parse(middleware.UserID(c))
}
