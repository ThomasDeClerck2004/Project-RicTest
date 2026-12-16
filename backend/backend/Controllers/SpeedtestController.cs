using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Mvc;

namespace UraDuras.Api.Controllers;

[ApiController]
[Route("api/speedtest")]
public class SpeedtestController : ControllerBase
{
    private const int ChunkSize = 64 * 1024;
    private const int MaxDownloadBytes = 200 * 1024 * 1024;
    private const int MaxUploadBytes = 32 * 1024 * 1024;

    [HttpGet("ping")]
    public IActionResult Ping() => NoContent();

    [HttpGet("download")]
    public async Task<IActionResult> Download(
        [FromQuery, Range(1, MaxDownloadBytes)] int bytes,
        CancellationToken cancellationToken)
    {
        Response.ContentType = "application/octet-stream";
        Response.ContentLength = bytes;

        var chunk = new byte[ChunkSize];
        RandomNumberGenerator.Fill(chunk);

        var remaining = bytes;
        while (remaining > 0)
        {
            var size = Math.Min(remaining, ChunkSize);
            await Response.Body.WriteAsync(chunk.AsMemory(0, size), cancellationToken);
            remaining -= size;
        }

        return new EmptyResult();
    }

    [HttpPost("upload")]
    [RequestSizeLimit(MaxUploadBytes)]
    public async Task<IActionResult> Upload(CancellationToken cancellationToken)
    {
        await Request.Body.CopyToAsync(Stream.Null, cancellationToken);

        return NoContent();
    }
}