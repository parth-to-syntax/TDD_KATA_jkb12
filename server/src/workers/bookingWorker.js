/**
 * AWS SQS Worker Lambda for asynchronous post-booking tasks
 * (e.g., sending booking confirmation emails/receipts, analytics).
 */
export async function handler(event) {
  for (const record of event.Records || []) {
    try {
      const payload = JSON.parse(record.body);
      console.log('Processed booking SQS message:', {
        messageId: record.messageId,
        bookingReference: payload.bookingReference,
        userId: payload.userId,
      });
    } catch (error) {
      console.error('Failed to process SQS record:', record.messageId, error);
      throw error; // Re-throw so SQS retries / routes to DLQ after maxReceiveCount
    }
  }
  return { status: 'ok', processed: (event.Records || []).length };
}
