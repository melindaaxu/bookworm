/*
GenAI use: Claude Opus 5.5
Prompt: Code Logic Developer
Context: A book's page displays information about the exact date a user created a review. 
It gives context to the period of time in which a book is ranked, as well as help to calculate when a book is trending. 
Task: create a function that takes in an ISO date string and returns a human-readable string indicating how long ago that date was from the current time. 
The function should return "just now" for dates within the last minute, "X minutes ago" for dates within the last hour, "X hours ago" for dates within the last day, and "X days ago" for dates within the last week. 
For dates older than a week, it should return the formatted date using the format "Month Day, Year at Hour:Minute AM/PM". 
Ensure that the function handles edge cases such as future dates and invalid input gracefully.
*/

// "just now", "10 minutes ago", "3 hours ago", "2 days ago"
export function timeAgo(isoString) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(isoString).getTime()) / 1000));
  if (seconds < 60) return 'just now';

  const units = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [name, size] of units) {
    if (seconds >= size) {
      const count = Math.floor(seconds / size);
      return `${count} ${name}${count === 1 ? '' : 's'} ago`;
    }
  }
}


//[GenAI Use] Reflection: The LLM provided a function that calculates the time elapsed since a given ISO date string and returns it in a readeable format.
//The function is simplistic and easy to understand, and since it doesn't rely on external reuse, it is not prone to security breaches.