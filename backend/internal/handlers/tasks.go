package handlers

import (
	"fmt"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/minicrm/backend/internal/models"
)

func (h *Handler) ListTasks(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var tasks []models.Task
	if err := withRetry(func() error {
		return h.DB.Where("user_id = ?", uid).Order("created_at DESC").Find(&tasks).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка загрузки")
	}
	return c.JSON(tasks)
}

func (h *Handler) CreateTask(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	var task models.Task
	if err := c.BodyParser(&task); err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректное тело")
	}

	task.UserID = uid
	task.ID = uuid.Nil
	task.Title = strings.TrimSpace(task.Title)
	if task.Title == "" {
		return fail(c, fiber.StatusBadRequest, "укажи название задачи")
	}

	if err := withRetry(func() error {
		return h.DB.Create(&task).Error
	}); err != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка создания")
	}
	h.deferLogActivity(uid, "task", fmt.Sprintf("Задача «%s» добавлена", task.Title))
	return c.Status(fiber.StatusCreated).JSON(task)
}

func (h *Handler) UpdateTask(c *fiber.Ctx) error {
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

	res := h.DB.Model(&models.Task{}).Where("id = ? AND user_id = ?", id, uid).Updates(body)
	if res.Error != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка обновления")
	}
	if res.RowsAffected == 0 {
		return fail(c, fiber.StatusNotFound, "не найдено")
	}

	var task models.Task
	_ = h.DB.First(&task, "id = ?", id)
	return c.JSON(task)
}

func (h *Handler) DeleteTask(c *fiber.Ctx) error {
	uid, err := userUUID(c)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный user id")
	}

	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "некорректный id")
	}

	res := h.DB.Where("id = ? AND user_id = ?", id, uid).Delete(&models.Task{})
	if res.Error != nil {
		return fail(c, fiber.StatusBadGateway, "ошибка удаления")
	}
	if res.RowsAffected == 0 {
		return fail(c, fiber.StatusNotFound, "не найдено")
	}
	return c.JSON(fiber.Map{"status": "deleted"})
}
