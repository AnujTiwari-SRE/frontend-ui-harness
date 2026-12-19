import { bootstrapApplication } from "@angular/platform-browser"
import { AppComponent } from "./app/app.component"

// Tokens: copy core/tokens.css into src/styles.css :root + .dark (README).
bootstrapApplication(AppComponent).catch((err) => console.error(err))
