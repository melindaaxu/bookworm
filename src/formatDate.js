/*
GenAI use: Claude Opus 5.5
Prompt: Code Logic Developer
Context: A book's page displays information about the exact date a user created a review. 
It gives context to the period of time in which a book is ranked, as well as help to calculate when a book is trending. 
Task: create and update files necessary to display the exact time a user ranked a book in their library and on the book page, 
using the existing database column `ranked_at` in the `rankings` table. The time should be displayed in the user's local timezone 
and formatted as "Month Day, Year at Hour:Minute AM/PM". Update the backend to include this information in the API responses for both the library and book pages. 
Update the frontend components to display this information appropriately.
*/

// "November 28, 2026 at 3:41 PM", shown in the reader's own time zone
export function formatDateTime(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'long',
    timeStyle: 'short',
  });
}

//Reflection: The LLM provided a function that formats an ISO date string into a human-readable format, displaying the date and time in the user's local timezone. 
//Since it did NOT prompt me to remove/replace any other code in other files (only adding), it not introduce any new potential security or general errors that would difficult to untangle