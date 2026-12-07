# DailyNest

DailyNest is a lightweight, responsive home inventory manager built with **HTML, CSS and vanilla JavaScript**. Track household groceries, monitor low stock and expiry dates, and maintain a shopping list — without creating an account or setting up a backend.

## Live Demo

https://dharshinidhanushkodi.github.io/DailyNest/

## Features

- Add, edit and delete home inventory items.
- Organize items by category.
- Track quantity with custom units.
- Set a low-stock threshold for each item.
- Identify low-stock, expired and soon-to-expire products.
- Expiry reminders for items expiring within 7 days.
- Search items by name.
- Filter inventory by category and stock status.
- Add products to a shopping list.
- Mark shopping-list entries as completed or remove them.
- Clear completed entries or the entire shopping list.
- Export inventory as a CSV file.
- Save inventory and shopping-list data in browser LocalStorage.
- Responsive layout for desktop, tablet and mobile.

## Built With

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage
- Git and GitHub
- GitHub Pages

## Project Structure

```text
smart-grocery-home-inventory/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run Locally

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in your browser, or use the VS Code Live Server extension.
4. Add an item to your inventory and refresh the page to confirm that it is saved.

### Clone

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

## How to Use

1. Click **Add item**.
2. Enter the item name, category, unit, current quantity and low-stock threshold.
3. Optionally add an expiry date.
4. Save the item. HomeStock calculates its stock/expiry status.
5. Use search and filters to find products.
6. Use the plus icon beside an item to add it to your shopping list.
7. Tick shopping-list entries as you buy them.
8. Click **Export CSV** to download your inventory.

## Status Rules

- **Expired:** expiry date is before today.
- **Expiring soon:** expiry date is today or within the next 7 days.
- **Low stock:** quantity is less than or equal to the item's low-stock threshold, unless an expiry status takes priority.
- **In stock:** none of the above conditions apply.

## Data and Privacy

HomeStock stores inventory and shopping-list information in the browser's LocalStorage on the current device and browser. There is no server, account, cloud backup or automatic cross-device sync. Clearing browser site data can erase saved records. Export your inventory CSV periodically if you need a separate copy.

## Deployment with GitHub Pages

1. Create a GitHub repository.
2. Upload `index.html`, `style.css`, `script.js` and `README.md` directly into the repository's root folder.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**.
6. Click **Save**.
7. Wait for the Pages deployment to finish. Your site URL will be shown in the Pages settings.

The `index.html` file must be at the top level of the selected publishing folder.

## Future Improvements

- Optional barcode scanning.
- Pantry usage history.
- Import inventory from CSV.
- Multiple household profiles.
- Cloud sync and shared household access.

## Author

**Dharshini Dhanushkodi**

GitHub: https://github.com/DharshiniDhanushkodi

## License

This project is available for learning and personal use.
