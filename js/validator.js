// ISBN-13 validator
// Returns { valid: true/false, isbn: cleaned digits, message: why }

function validateISBN(input) {
  // allow people to type dashes or spaces
  let isbn = input.replace(/[-\s]/g, "");

  if (isbn === "") {
    return { valid: false, isbn, message: "The input is empty. Please type an ISBN-13." };
  }

  for (let i = 0; i < isbn.length; i++) {
    if (isbn[i] < "0" || isbn[i] > "9") {
      return { valid: false, isbn, message: `"${isbn[i]}" is not a digit. An ISBN-13 can only have numbers (0-9).` };
    }
  }

  if (isbn.length !== 13) {
    return { valid: false, isbn, message: `It has ${isbn.length} digits. An ISBN-13 needs exactly 13.` };
  }

  let prefix = isbn.substring(0, 3);
  if (prefix !== "978" && prefix !== "979") {
    return { valid: false, isbn, message: `It starts with ${prefix}. An ISBN-13 must start with 978 or 979.` };
  }

  // first 12 digits: odd positions x1, even positions x3
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    let digit = Number(isbn[i]);
    if (i % 2 === 0) {
      sum += digit;
    } else {
      sum += digit * 3;
    }
  }

  let checkDigit = (10 - (sum % 10)) % 10;
  let lastDigit = Number(isbn[12]);

  if (checkDigit !== lastDigit) {
    return { valid: false, isbn, message: `Wrong check digit. The last digit should be ${checkDigit}, but it is ${lastDigit}.` };
  }

  return { valid: true, isbn, message: `Valid ISBN-13! Weighted sum is ${sum}, so the check digit ${checkDigit} matches.` };
}

// formats 9780306406157 -> 978-030640615-7 for display
function formatISBN(isbn) {
  return isbn.substring(0, 3) + "-" + isbn.substring(3, 12) + "-" + isbn[12];
}
