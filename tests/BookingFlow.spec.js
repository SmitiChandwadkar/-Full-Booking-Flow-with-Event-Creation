import { test, expect } from '@playwright/test'; 
const { chromium } = require('@playwright/test');

const BASE_URL      = 'https://eventhub.rahulshettyacademy.com'
//Credentials 

const USER_EMAIL    = 'jackgill@gmail.com';
const USER_PASSWORD = 'Test@123'; 

async function login(page) {
     const browser = await chromium.launch({
    //headless: false
    });
  await page.goto(`${BASE_URL}/login`);
  await page.getByPlaceholder('you@email.com').fill(USER_EMAIL);
  await page.getByLabel('Password').fill(USER_PASSWORD);
  await page.locator('#login-btn').click();
  await expect(page.getByRole('link', { name: 'Browse Events →' })).toBeVisible();  
}

test('create event via UI, book it, and verify seat reduction', async ({ page }) => {
 //Step 1: Log in as admin and create a new event
  await login(page);
 // Step 2: Navigate to admin events page and create a new event
  await page.goto(`${BASE_URL}/admin/events`);
const eventTitle = `Test Event ${Date.now()}`;
await page.locator('#event-title-input').fill(eventTitle);
await page.locator('#admin-event-form textarea').fill('Playwright Session');
await page.getByLabel('City').fill('Pune');
await page.getByLabel('Venue').fill('Blue Hall');
await page.getByLabel('Event Date & Time').fill('2027-12-27T12:00');
await page.getByLabel('Price ($)').fill('1000');
await page.getByLabel('Total Seats').fill('350');
await page.locator('#add-event-btn').click();
await expect(page.getByText('Event created!')).toBeVisible();
console.log(`Created event: "${eventTitle}"`);
// Step 3: Go to Events page and find the newly created card
await page.goto(`${BASE_URL}/events`);
const eventCards = page.getByTestId('event-card');
await expect(eventCards.first()).toBeVisible();
const targetCard = eventCards.filter({ hasText: eventTitle }).first();
await expect(targetCard).toBeVisible({ timeout: 5000 });
const seatsBeforeBooking = parseInt(await targetCard.getByText('seat').first().innerText());
console.log(`Seats before booking: ${seatsBeforeBooking}`);
await targetCard.getByTestId('book-now-btn').click();

//Step 4: Fill booking form and confirm booking
const ticketCount = page.locator('#ticket-count');
await expect(ticketCount).toHaveText('1');
await page.getByLabel('Full Name').fill('Aarya Jadhav');
await page.locator('#customer-email').fill('aarya.jadhav@example.com');
await page.getByPlaceholder('+91 98765 43210').fill('9878094567');
await page.locator('.confirm-booking-btn').click();

// Step 5: Verify booking confirmation and capture booking reference
 const bookingRefEl = page.locator('.booking-ref').first();
  await expect(bookingRefEl).toBeVisible();
const bookingRef = (await bookingRefEl.innerText()).trim();
  expect(bookingRef.charAt(0)).toBe(eventTitle.trim().charAt(0).toUpperCase());
console.log(`Booking confirmed. Ref: ${bookingRef}`);

 // Step 6: Verify booking appears in My Bookings 
  await page.getByRole('link', { name: 'View My Bookings' }).click();
  await expect(page).toHaveURL(`${BASE_URL}/bookings`);
  const bookingCards = page.locator('#booking-card');
  await expect(bookingCards.first()).toBeVisible();
  const matchingCard = bookingCards.filter({ has: page.locator('.booking-ref', { hasText: bookingRef }) });
  await expect(matchingCard).toBeVisible();
  await expect(matchingCard).toContainText(eventTitle);
  console.log(`Booking card found in My Bookings for ref: ${bookingRef}`);

   // Step 7: Verify seat count reduced on Events page 
  await page.goto(`${BASE_URL}/events`);
  await expect(eventCards.first()).toBeVisible();

  // Find the same event by title
  const updatedCard       = eventCards.filter({ hasText: eventTitle }).first();
  await expect(updatedCard).toBeVisible();

  const seatsAfterBooking = parseInt(await updatedCard.getByText('seat').first().innerText());
  console.log(`Seats after booking: ${seatsAfterBooking}`);

  // Booked 1 ticket — count must drop by exactly 1
  expect(seatsAfterBooking).toBe(seatsBeforeBooking - 1);
});










