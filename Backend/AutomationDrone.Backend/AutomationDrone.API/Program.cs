using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

// Get the database connection string from Dev.json/Prod.json config file
var dbConnectionString = builder.Configuration.GetConnectionString("FlightDb");

builder.Services.AddDbContext<DroneDbContext>(o =>
    o.UseMySql(dbConnectionString, ServerVersion.AutoDetect(dbConnectionString)));

builder.Services.AddScoped<IFlightService, FlightService>();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS: wide-open for dev
builder.Services.AddCors(options =>
{
    options.AddPolicy("DevAll", policy =>
        policy
            .AllowAnyOrigin()   // until auth implementation
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

if(app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("DevAll");  // Needs to be before MapControllers
app.MapControllers();
app.Run();