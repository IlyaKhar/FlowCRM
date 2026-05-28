package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/minicrm/backend/internal/models"
)

func (h *Handler) Stats(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var leads []models.Lead
	var tasks []models.Task
	if err := withRetry(func() error {
		if err := h.DB.Select("status", "amount").Where("user_id = ?", uid).Find(&leads).Error; err != nil {
			return err
		}
		return h.DB.Select("completed").Where("user_id = ?", uid).Find(&tasks).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка статистики")
	}

	totalAmount := 0.0
	won, active := 0, 0
	for _, l := range leads {
		if l.Status == "won" {
			won++
		}
		if l.Status != "lost" {
			active++
		}
		totalAmount += l.Amount
	}

	doneTasks := 0
	for _, t := range tasks {
		if t.Completed {
			doneTasks++
		}
	}

	return c.JSON(fiber.Map{
		"leads_total":  len(leads),
		"leads_active": active,
		"leads_won":    won,
		"pipeline_sum": totalAmount,
		"tasks_total":  len(tasks),
		"tasks_done":   doneTasks,
	})
}
