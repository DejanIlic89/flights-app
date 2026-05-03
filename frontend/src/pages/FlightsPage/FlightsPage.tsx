import { useEffect, useState } from "react";
import type { FlightDTO } from "../../types/flight";
import { fetchFlights } from "../../services/flightsApi";
import FlightCard from "../../components/FlightCard";
import { useAuthContext } from "../../context/useAuthContext";
import { createBooking } from "../../services/bookingsApi";
import styles from "./FlightsPage.module.css";
import { ApiError } from "../../services/ApiError";

function FlightsPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [sort, setSort] = useState("");

  const [flights, setFlights] = useState<FlightDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  const { token, logout } = useAuthContext();

  useEffect(() => {
    const loadInitialFlights = async () => {
      setError("");
      setIsLoading(true);

      try {
        const result = await fetchFlights();
        setFlights(result.slice(0, 6));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch flights",
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialFlights();
  }, []);

  const handleSearchSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const params = {
      origin,
      destination,
      departureDate,
      ...(sort ? { sort: sort as "cheapest" | "fastest" | "earliest" } : {}),
    };

    setError("");
    setIsLoading(true);

    try {
      const result = await fetchFlights(params);
      setFlights(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch flights");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookFlight = async (flightId: string) => {
    if (!token) {
      setBookingError("You must be logged in to book a flight.");
      return;
    }

    setBookingError("");
    setBookingSuccess("");

    try {
      await createBooking({ flightId }, token);
      setBookingSuccess("Flight booked successfully.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        setBookingError("Session expired. Please log in again.");
        return;
      }

      setBookingError(
        err instanceof Error ? err.message : "Failed to create booking",
      );
    }
  };

  return (
    <div className={styles.flightsPage}>
      <h1 className={styles.title}>Find Flights</h1>

      <section className={styles.searchSection}>
        <form className={styles.searchForm} onSubmit={handleSearchSubmit}>
          <input
            id="origin"
            type="text"
            placeholder="From (e.g. Belgrade)"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
          />

          <input
            id="destination"
            type="text"
            placeholder="To (e.g. Paris)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />

          <input
            id="departureDate"
            type="date"
            value={departureDate}
            className={!departureDate ? styles.inputMuted : ""}
            onChange={(e) => setDepartureDate(e.target.value)}
          />

          <select
            id="sort"
            value={sort}
            className={!sort ? styles.inputMuted : ""}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Sort by</option>
            <option value="cheapest">Cheapest</option>
            <option value="fastest">Fastest</option>
            <option value="earliest">Earliest</option>
          </select>

          <button type="submit" disabled={isLoading}>
            Search flights
          </button>
        </form>
      </section>

      <section className={styles.resultsSection}>
        {bookingError && (
          <p className={`${styles.message} ${styles.errorMessage}`}>
            {bookingError}
          </p>
        )}
        {bookingSuccess && (
          <p className={`${styles.message} ${styles.successMessage}`}>
            {bookingSuccess}
          </p>
        )}

        {isLoading && <p>Loading flights...</p>}
        {error && (
          <p className={`${styles.message} ${styles.errorMessage}`}>{error}</p>
        )}
        {!isLoading && !error && flights.length === 0 && (
          <p>No flights found.</p>
        )}

        {!isLoading && !error && flights.length > 0 && (
          <div className={styles.results}>
            {flights.map((flight) => (
              <FlightCard
                key={flight.id}
                flight={flight}
                onBook={handleBookFlight}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default FlightsPage;
