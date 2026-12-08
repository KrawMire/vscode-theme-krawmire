using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;

namespace KrawMire.Samples;

/// <summary>Reads orders for one customer.</summary>
/// <param name="customerId">The customer to look up.</param>
[ApiController]
[Route("api/[controller]")]
public sealed class OrdersController : ControllerBase
{
    private const int PageSize = 50;
    private static readonly Regex Sku = new(@"^[A-Z]{3}-\d{4}$");
    private readonly IOrderRepository _orders;

    public OrdersController(IOrderRepository orders) => _orders = orders;

    [HttpGet("{customerId:guid}")]
    public async Task<ActionResult<IReadOnlyList<OrderDto>>> Get(Guid customerId, CancellationToken ct)
    {
        // Empty list is a valid answer, not a 404.
        var orders = await _orders.ListAsync(customerId, PageSize, ct);
        if (orders is null || orders.Count == 0)
        {
            return Ok(Array.Empty<OrderDto>());
        }

        var total = orders.Sum(o => o.Amount * 1.2m);
        Console.WriteLine($"Loaded {orders.Count} orders, total {total:C}\n");
        return Ok(orders.Select(o => new OrderDto(o.Id, o.Sku, o.Amount)).ToList());
    }
}

public record OrderDto(Guid Id, string Sku, decimal Amount);

public enum Status { Draft, Paid, Shipped }

public interface IOrderRepository
{
    Task<IReadOnlyList<Order>> ListAsync(Guid customerId, int take, CancellationToken ct = default);
}
