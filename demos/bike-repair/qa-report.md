# QA report: Sidestand booking page

Sample report. The page is a demo for a fictional business.

- **Tested:** 25 December 2026, locally, in one Chromium-based browser at 1280 x 900 and 375 x 812
- **Result:** 3 issues found, 3 fixed and retested, none open
- **Not tested:** Safari, Firefox, real phones, screen readers, page speed

## Issues

| ID | Severity | Issue | Status |
|---|---|---|---|
| BUG-1 | High | The form accepts a phone number with only 4 digits | Fixed, passed retest |
| BUG-2 | Medium | The "Book visit" text is smaller than the design size | Fixed, passed retest |
| BUG-3 | Low | The phone error doesn't mention the 15-digit limit | Fixed in the page text |

### BUG-1: Phone number with only 4 digits is accepted

**Steps**
1. Open the page and go to "Book a visit".
2. Enter any name and a future date.
3. In Phone, enter `1  2  3  4` with two spaces between the digits.
4. Select "Book visit".

**Expected:** an error asks for a longer phone number.
**Actual:** the phone number is accepted.
**Cause:** the check counted spaces as digits.
**Fix:** spaces, hyphens and brackets are removed before the digits are counted.

## Test cases

| ID | Test | Expected | Result |
|---|---|---|---|
| TC-1 | Select each of the 5 bike parts (scripted) | Name, price and form selection match | Pass |
| TC-2 | Select the chain and saddle with the mouse | The correct repair is shown | Pass |
| TC-3 | Select the saddle with Enter (scripted) | Saddle repair is shown | Pass |
| TC-4 | Submit an empty form | Asks for a name | Pass |
| TC-5 | Submit letters as a phone number | Phone error | Pass |
| TC-6 | Phone with 4 digits and extra spaces | Phone error | Failed, then passed after the fix |
| TC-7 | Phone with 7 digits | Phone error | Pass |
| TC-8 | Phone with 8 digits | Accepted | Pass |
| TC-9 | Phone with 16 digits | Phone error | Pass |
| TC-10 | Phone written as +20 100 000 0000 | Accepted | Pass |
| TC-11 | No date, or a past date | Asks for a valid date | Pass |
| TC-12 | Valid form | Demo confirmation appears | Pass |
| TC-13 | Page at 375 px wide | No sideways scrolling | Pass |
| TC-14 | Browser console while loading | No errors | Pass |
