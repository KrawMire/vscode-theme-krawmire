-- Monthly revenue per customer, paid orders only.
CREATE TABLE orders (
    order_id    UUID PRIMARY KEY,
    customer_id UUID NOT NULL REFERENCES customers (customer_id),
    amount      NUMERIC(12, 2) NOT NULL DEFAULT 0,
    status      VARCHAR(16) NOT NULL CHECK (status IN ('draft', 'paid', 'shipped')),
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX ix_orders_customer ON orders (customer_id, created_at);

SELECT c.name,
       DATE_TRUNC('month', o.created_at) AS month,
       COUNT(*)                          AS order_count,
       SUM(o.amount)                     AS revenue
FROM orders AS o
INNER JOIN customers AS c ON c.customer_id = o.customer_id
WHERE o.status = 'paid'
  AND o.created_at >= NOW() - INTERVAL '1 year'
  AND o.amount > 100.50
GROUP BY c.name, month
HAVING SUM(o.amount) > 1000
ORDER BY revenue DESC
LIMIT 20;

UPDATE orders SET status = 'shipped' WHERE order_id = $1 AND status IS NOT NULL;
