package handlers

import (
	"fmt"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/models"
)

func (h *Handler) ListClients(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var clients []models.Client
	if err := withRetry(func() error {
		return h.DB.Where("user_id = ?", uid).Order("created_at DESC").Find(&clients).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка загрузки")
	}
	return c.JSON(clients)
}

func (h *Handler) CreateClient(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var client models.Client
	if err := c.BodyParser(&client); err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректное тело")
	}

	client.UserID = uid
	client.ID = uuid.Nil
	client.Name = strings.TrimSpace(client.Name)
	if client.Name == "" {
		return fail(c, fiber.StatusBadRequest, "укажи имя клиента")
	}
	if client.Email != nil {
		trimmed := strings.TrimSpace(*client.Email)
		if trimmed == "" {
			client.Email = nil
		} else {
			client.Email = &trimmed
		}
	}

	if err := withRetry(func() error {
		return h.DB.Create(&client).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка создания — Supabase не ответил, попробуй ещё раз")
	}
	h.deferLogActivity(uid, "client", fmt.Sprintf("Добавлен клиент «%s»", client.Name))
	return c.Status(fiber.StatusCreated).JSON(client)
}

func (h *Handler) UpdateClient(c *fiber.Ctx) error {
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

	var client models.Client
	var affected int64
	if err := withRetry(func() error {
		res := h.DB.Model(&models.Client{}).Where("id = ? AND user_id = ?", id, uid).Updates(body)
		if res.Error != nil {
			return res.Error
		}
		affected = res.RowsAffected
		return nil
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка обновления")
	}
	if affected == 0 {
		return fail(c, fiber.StatusNotFound, "не найдено")
	}
	if err := withRetry(func() error {
		return h.DB.First(&client, "id = ?", id).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка обновления")
	}
	return c.JSON(client)
}

func (h *Handler) DeleteClient(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный id")
	}

	var affected int64
	if err := withRetry(func() error {
		res := h.DB.Where("id = ? AND user_id = ?", id, uid).Delete(&models.Client{})
		if res.Error != nil {
			return res.Error
		}
		affected = res.RowsAffected
		return nil
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка удаления")
	}
	if affected == 0 {
		return fail(c, fiber.StatusNotFound, "не найдено")
	}
	return c.JSON(fiber.Map{"status": "deleted"})
}
