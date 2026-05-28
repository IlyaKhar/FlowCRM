package handlers

import (
	"strings"
	"time"
)

// withRetry — 2 попытки, пауза побольше (не долбим pooler)
func withRetry(fn func() error) error {
	var last error
	delays := []time.Duration{0, 3 * time.Second, 8 * time.Second, 15 * time.Second}
	for i := 0; i < len(delays); i++ {
		if delays[i] > 0 {
			time.Sleep(delays[i])
		}
		if err := fn(); err != nil {
			last = err
			if !isTransientDB(err) || i == len(delays)-1 {
				return err
			}
			continue
		}
		return nil
	}
	return last
}

func isTransientDB(err error) bool {
	if err == nil {
		return false
	}
	s := strings.ToLower(err.Error())
	return strings.Contains(s, "wsarecv") ||
		strings.Contains(s, "conn closed") ||
		strings.Contains(s, "connection reset") ||
		strings.Contains(s, "timeout") ||
		strings.Contains(s, "failed to respond") ||
		strings.Contains(s, "emaxconnsession") ||
		strings.Contains(s, "max clients reached")
}
