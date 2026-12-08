// Package store keeps orders in memory.
package store

import (
	"context"
	"errors"
	"fmt"
	"sync"
)

const pageSize = 50

var ErrNotFound = errors.New("order not found")

// Order is one customer order.
type Order struct {
	ID       string  `json:"id" db:"order_id"`
	Customer string  `json:"customer"`
	Amount   float64 `json:"amount,omitempty"`
	Paid     bool    `json:"paid"`
}

type Repository interface {
	Get(ctx context.Context, id string) (*Order, error)
}

type memoryStore struct {
	mu     sync.RWMutex
	orders map[string]Order
}

func NewMemoryStore() *memoryStore {
	return &memoryStore{orders: make(map[string]Order, pageSize)}
}

func (s *memoryStore) Get(ctx context.Context, id string) (*Order, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	o, ok := s.orders[id]
	if !ok {
		return nil, fmt.Errorf("get %q: %w", id, ErrNotFound)
	}
	return &o, nil
}

func (s *memoryStore) Watch(ctx context.Context) <-chan Order {
	out := make(chan Order)
	go func() {
		defer close(out)
		for _, o := range s.orders {
			select {
			case out <- o:
			case <-ctx.Done():
				return
			}
		}
	}()
	return out
}
