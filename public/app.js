/**
 * Sends a search request to the backend and displays JSON results.
 */
async function search() {
  const query = document.getElementById("q").value;
  const out = document.getElementById("out");
  const exportBtn = document.getElementById("export-btn");

  // Validation: ensure the user actually entered a keyword
  if (!query) {
    return alert("Please enter a keyword to search!");
  }

  // Visual feedback for the user while waiting for the response
  out.textContent = "Searching...";
  if (exportBtn) exportBtn.style.display = "none";

  try {
    // Correct endpoint: calling /search and passing the query safely using encodeURIComponent
    const res = await fetch(`/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();

    // Check if we received valid search results
    if (data.results && data.results.length > 0) {
      // Display the beautifully formatted JSON results on the screen
      out.textContent = JSON.stringify(data, null, 2);
      
      // Reveal the "Download CSV" button now that data is available
      if (exportBtn) exportBtn.style.display = "inline-block";
    } else {
      out.textContent = "No results found for this keyword.";
    }
  } catch (error) {
    // Handle frontend or network errors gracefully
    out.textContent = "Server error: " + error.message;
  }
}

/**
 * Redirects the browser to the /export endpoint to trigger a CSV file download.
 */
function exportToCSV() {
  const query = document.getElementById("q").value;
  if (!query) return;

  // Simple browser redirect that forces the backend to deliver the results.csv file
  window.location.href = `/export?q=${encodeURIComponent(query)}`;
}