// Saves the settings, as far as an example can: no server is asked, and nothing is
// kept. A real app sends the form to its own, and says so once it has answered.
import { toast } from "./toast.js";

document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  toast("Settings saved");
});
