package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/models"
)

func (h *Handler) ListActivities(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var items []models.Activity
	if err := withRetry(func() error {
		return h.DB.Where("user_id = ?", uid).Order("created_at DESC").Find(&items).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка загрузки")
	}
	return c.JSON(items)
}

func (h *Handler) CreateActivity(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var item models.Activity
	if err := c.BodyParser(&item); err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректное тело")
	}

	item.UserID = uid
	item.ID = uuid.Nil

	if err := h.DB.Create(&item).Error; err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка создания")
	}
	return c.Status(fiber.StatusCreated).JSON(item)
}
