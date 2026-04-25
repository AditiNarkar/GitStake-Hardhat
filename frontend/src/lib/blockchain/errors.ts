export function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 4001
  ) {
    return "Wallet connection request was rejected.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong while talking to the contracts.";
}
