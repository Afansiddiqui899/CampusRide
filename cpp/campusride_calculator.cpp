// CampusRide fuel & cost sharing calculator.
// Usage: calculator <distance> <mileage> <fuelPrice> <passengers> <additionalExpenses> <individualCost>
// Prints exactly one line of JSON and always exits with code 0.

#include <cerrno>
#include <cmath>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

namespace {

bool parseNumber(const char* raw, double& out) {
    if (raw == nullptr || *raw == '\0') return false;
    char* end = nullptr;
    errno = 0;
    const double value = std::strtod(raw, &end);
    if (end == raw || *end != '\0') return false;  // trailing garbage / no digits
    if (errno == ERANGE) return false;
    if (!std::isfinite(value)) return false;       // reject NaN / Infinity
    out = value;
    return true;
}

std::string escapeJson(const std::string& text) {
    std::string out;
    out.reserve(text.size() + 8);
    for (char ch : text) {
        switch (ch) {
            case '"': out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n"; break;
            case '\r': out += "\\r"; break;
            case '\t': out += "\\t"; break;
            default: out += ch; break;
        }
    }
    return out;
}

void printError(const std::string& message) {
    std::cout << "{\"ok\":false,\"error\":\"" << escapeJson(message) << "\"}" << std::endl;
}

}  // namespace

int main(int argc, char** argv) {
    if (argc < 7) {
        printError("Expected 6 numeric arguments: distance, mileage, fuelPrice, passengers, additionalExpenses, individualCost.");
        return 0;
    }

    const char* labels[6] = {"Distance", "Mileage", "Fuel price", "Passengers", "Additional expenses", "Individual cost"};
    double values[6] = {0, 0, 0, 0, 0, 0};

    for (int i = 0; i < 6; ++i) {
        if (!parseNumber(argv[i + 1], values[i])) {
            printError(std::string(labels[i]) + " must be a valid number.");
            return 0;
        }
    }

    const double distance = values[0];
    const double mileage = values[1];
    const double fuelPrice = values[2];
    const double passengers = values[3];
    const double additionalExpenses = values[4];
    const double individualCost = values[5];

    if (distance <= 0) {
        printError("Distance must be greater than 0.");
        return 0;
    }
    if (mileage <= 0) {
        printError("Mileage must be greater than 0.");
        return 0;
    }
    if (fuelPrice < 0) {
        printError("Fuel price must be 0 or greater.");
        return 0;
    }
    if (additionalExpenses < 0) {
        printError("Additional expenses must be 0 or greater.");
        return 0;
    }
    if (individualCost < 0) {
        printError("Individual cost must be 0 or greater.");
        return 0;
    }
    if (passengers < 1 || passengers != std::floor(passengers)) {
        printError("Passengers must be a whole number of at least 1.");
        return 0;
    }

    const double fuelRequired = distance / mileage;
    const double fuelCost = fuelRequired * fuelPrice;
    const double totalRideCost = fuelCost + additionalExpenses;
    const double costPerPassenger = totalRideCost / passengers;
    const double savingsPerPassenger = individualCost - costPerPassenger;
    const double totalGroupSavings = savingsPerPassenger * passengers;

    if (!std::isfinite(fuelRequired) || !std::isfinite(fuelCost) || !std::isfinite(totalRideCost) ||
        !std::isfinite(costPerPassenger) || !std::isfinite(savingsPerPassenger) || !std::isfinite(totalGroupSavings)) {
        printError("Calculation produced a non-finite value. Please check the inputs.");
        return 0;
    }

    std::cout << std::fixed;
    std::cout << "{\"ok\":true"
              << ",\"fuelRequired\":" << std::setprecision(4) << fuelRequired
              << ",\"fuelCost\":" << std::setprecision(2) << fuelCost
              << ",\"totalRideCost\":" << std::setprecision(2) << totalRideCost
              << ",\"costPerPassenger\":" << std::setprecision(2) << costPerPassenger
              << ",\"savingsPerPassenger\":" << std::setprecision(2) << savingsPerPassenger
              << ",\"totalGroupSavings\":" << std::setprecision(2) << totalGroupSavings
              << "}" << std::endl;
    return 0;
}
