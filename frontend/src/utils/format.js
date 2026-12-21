
export function currency(value) {

  if (value == null || value === "") {
    return "—";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {

    style: "currency",

    currency: "INR",

    maximumFractionDigits: 0,

  }).format(amount);

}


export function formatLabel(value = "") {

  if (value == null) {
    return "";
  }

  const text = String(value).replaceAll("_", " ");

  return text.charAt(0).toUpperCase() + text.slice(1);

}


export function getError(error) {

  const status = error?.response?.status;

  const detail = error?.response?.data?.detail;

  // Request timeout

  if (
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT"
  ) {

    return (
      "The request is taking longer than expected. " +
      "Please try again shortly."
    );

  }

  // Network or backend connectivity failure

  if (
    error?.code === "ERR_NETWORK" ||
    (error?.isAxiosError && !error?.response)
  ) {

    return (
      "Unable to connect to AarogyaPath AI. " +
      "Please check your internet connection " +
      "or backend availability."
    );

  }

  // HTTP error responses

  switch (status) {

    case 400:

      return (
        "Invalid or unsupported input. " +
        "Please review your preferences."
      );

    case 401:

      return "Authentication is required.";

    case 403:

      return "You do not have permission for this request.";

    case 404:

      return "The requested resource could not be found.";

    case 413:

      return (
        "Your request is too large. " +
        "Please shorten your message."
      );

    case 422:

      return (
        "Some input values are invalid. " +
        "Please check the information provided."
      );

    case 429:

      return (
        "Too many requests. Please wait a moment " +
        "before trying again."
      );

    case 500:

      return (
        "An unexpected server error occurred. " +
        "Please try again."
      );

    case 502:
    case 503:
    case 504:

      return (
        "AarogyaPath AI is temporarily unavailable. " +
        "Please try again shortly."
      );

    default:

      return (
        "Unable to complete the request. " +
        "Please try again."
      );

  }

}
