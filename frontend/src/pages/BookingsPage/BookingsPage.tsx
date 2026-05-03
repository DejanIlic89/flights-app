import { useEffect, useState } from "react";
import { useAuthContext } from "../../context/useAuthContext";
import type { BookingDTO } from "../../types/booking";
import { fetchMyBookings } from "../../services/bookingsApi";
import styles from "./BookingsPage.module.css";
import { ApiError } from "../../services/ApiError";

const formatDateTime = (value: string): string => {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function BookingsPage() {
  const { token, logout } = useAuthContext();

  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBookings = async () => {
      if (!token) {
        setError("You must be logged in to view bookings.");
        return;
      }

      setError("");
      setIsLoading(true);

      try {
        const result = await fetchMyBookings(token);
        setBookings(result);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          setError("Session expired. Please log in again.");
          return;
        }

        setError(
          err instanceof Error ? err.message : "Failed to fetch bookings",
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadBookings();
  }, [token, logout]);

  return (
    <div className={styles.bookingsPage}>
      <h1 className={styles.title}>My Bookings</h1>

      {isLoading && <p>Loading bookings...</p>}
      {error && <p className={styles.errorMessage}>{error}</p>}
      {!isLoading && !error && bookings.length === 0 && (
        <p>No bookings found.</p>
      )}

      {!isLoading && !error && bookings.length > 0 && (
        <div className={styles.results}>
          {bookings.map((booking) => (
            <article key={booking.id} className={styles.card}>
              <div className={styles.header}>
                <h2 className={styles.cardTitle}>
                  {booking.flight.airline} — {booking.flight.flightNumber}
                </h2>
                <p className={styles.price}>
                  {booking.flight.price} {booking.flight.currency}
                </p>
              </div>

              <p className={styles.status}>
                Status: <span>{booking.status}</span>
              </p>

              <p className={styles.bookedAt}>
                Booked at: {formatDateTime(booking.bookedAt)}
              </p>

              <p className={styles.route}>
                {booking.flight.departureCity} ({booking.flight.departureCode})
                → {booking.flight.arrivalCity} ({booking.flight.arrivalCode})
              </p>

              <div className={styles.meta}>
                <p>
                  <span>Departure:</span>{" "}
                  {formatDateTime(booking.flight.departureTime)}
                </p>
                <p>
                  <span>Arrival:</span>{" "}
                  {formatDateTime(booking.flight.arrivalTime)}
                </p>
                <p>
                  <span>Duration:</span> {booking.flight.durationMinutes} min
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default BookingsPage;
