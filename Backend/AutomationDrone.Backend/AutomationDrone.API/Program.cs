using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Services;
using Microsoft.VisualBasic;
using Microsoft.EntityFrameworkCore.Storage;

var builder = WebApplication.CreateBuilder(args);

var config = builder.Configuration;

// Get the database connection string from Dev.json/Prod.json config file
var dbConnectionString = builder.Configuration.GetConnectionString("FlightDb");

// For running in AWS RDS environment on Elastic with RDS
if (string.IsNullOrEmpty(dbConnectionString))
{
    var HOST = config["RDS_HOSTNAME"];
    var PORT = config["RDS_PORT"];
    var DATABASE_NAME = config["RDS_DB_NAME"];
    var USERNAME = config["RDS_USERNAME"];
    var PASSWORD = config["RDS_PASSWORD"];

    dbConnectionString = $"Host ={ HOST }; port = { PORT }; database ={ DATABASE_NAME }; Username ={ USERNAME }; Password ={ PASSWORD }";
}

// Configure database engine and context
builder.Services.AddDbContext<DroneDbContext>(o =>
    o.UseNpgsql(dbConnectionString));

builder.Services.AddScoped<IFlightService, FlightService>();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS: wide-open for dev environment testing
builder.Services.AddCors(options =>
{
    options.AddPolicy("DevAll", policy =>
        policy
            .AllowAnyOrigin()   // until auth implementation
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<DroneDbContext>();
    db.Database.Migrate();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("DevAll");  // Needs to be before MapControllers
app.MapControllers();
app.Run();