export async function getHealth() {
  try {
    const delayMs = Math.floor(Math.random() * 800) + 500;
    await new Promise((resolve) => setTimeout(resolve, delayMs));

    if (Math.random() < 0.15) {
      throw new Error(
        'Failed to get health status from server skibidi toilet. fanum tax',
      );
    }

    const status = Math.random() < 0.5 ? 'online' : 'offline';

    return { health: status, timestamp: new Date() };
  } catch (err) {
    throw err;
  }
}
