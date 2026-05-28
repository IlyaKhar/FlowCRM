package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/minicrm/backend/internal/models"
)

type profileUpdateBody struct {
	FullName *string `json:"full_name"`
	Company  *string `json:"company"`
	AvatarURL *string `json:"avatar_url"`
}

func (h *Handler) GetProfile(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var profile models.Profile
	if err := h.DB.First(&profile, "id = ?", uid).Error; err != nil {
		return c.JSON(fiber.Map{})
	}
	return c.JSON(profile)
}

func (h *Handler) UpdateProfile(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var body profileUpdateBody
	if err := c.BodyParser(&body); err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректное тело")
	}

	updates := map[string]any{}
	if body.FullName != nil {
		updates["full_name"] = *body.FullName
	}
	if body.Company != nil {
		updates["company"] = *body.Company
	}
	if body.AvatarURL != nil {
		updates["avatar_url"] = *body.AvatarURL
	}

	if len(updates) == 0 {
		return c.JSON(fiber.Map{"status": "ok"})
	}

	if err := h.DB.Model(&models.Profile{}).Where("id = ?", uid).Updates(updates).Error; err != nil {
		return fail(c, fiber.StatusBadGateway, "не удалось обновить профиль")
	}

	var profile models.Profile
	_ = h.DB.First(&profile, "id = ?", uid)
	return c.JSON(profile)
}

func (h *Handler) Seed(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	if err := seedDemo(h.DB, uid); err != nil {
		// не блокируем вход — демо опционально
		return c.JSON(fiber.Map{"status": "skipped", "reason": err.Error()})
	}
	return c.JSON(fiber.Map{"status": "seeded"})
}
