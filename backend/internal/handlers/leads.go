package handlers

import (
	"fmt"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/models"
)

func (h *Handler) ListLeads(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var leads []models.Lead
	if err := withRetry(func() error {
		return h.DB.Where("user_id = ?", uid).Order("created_at DESC").Find(&leads).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка загрузки")
	}
	return c.JSON(leads)
}

func (h *Handler) CreateLead(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var lead models.Lead
	if err := c.BodyParser(&lead); err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректное тело")
	}

	lead.UserID = uid
	lead.ID = uuid.Nil
	if lead.Status == "" {
		lead.Status = "new"
	}
	if lead.Priority == "" {
		lead.Priority = "medium"
	}

	if err := withRetry(func() error {
		return h.DB.Create(&lead).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка создания")
	}
	if lead.Title != "" {
		h.deferLogActivity(uid, "lead", fmt.Sprintf("Создан лид «%s»", lead.Title))
	}
	return c.Status(fiber.StatusCreated).JSON(lead)
}

func (h *Handler) UpdateLead(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный id")
	}

	var body map[string]any
	if err := c.BodyParser(&body); err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректное тело")
	}
	delete(body, "user_id")
	delete(body, "id")

	res := h.DB.Model(&models.Lead{}).Where("id = ? AND user_id = ?", id, uid).Updates(body)
	if res.Error != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка обновления")
	}
	if res.RowsAffected == 0 {
		return fail(c, fiber.StatusNotFound, "не найдено")
	}

	var lead models.Lead
	_ = h.DB.First(&lead, "id = ?", id)
	return c.JSON(lead)
}

func (h *Handler) DeleteLead(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный id")
	}

	res := h.DB.Where("id = ? AND user_id = ?", id, uid).Delete(&models.Lead{})
	if res.Error != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка удаления")
	}
	if res.RowsAffected == 0 {
		return fail(c, fiber.StatusNotFound, "не найдено")
	}
	return c.JSON(fiber.Map{"status": "deleted"})
}
