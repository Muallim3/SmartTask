# SmartTask – Personal Task Manager

SmartTask is a responsive, browser-based task management application designed to help users organise daily activities, manage priorities, track deadlines, and monitor their productivity.

The application provides a simple dashboard for managing personal and professional tasks. It works offline and stores task data locally in the browser, without requiring a backend server or cloud database.

## Features

### 1. Task Management
- Create new tasks.
- Edit existing tasks.
- Delete tasks.
- Mark tasks as completed.
- Track task progress and status.

### 2. Task Categories
Organise tasks into different categories:
- Work
- Personal
- Learning
- Projects
- Other

### 3. Priority Management
Assign priority levels to tasks:
- Low
- Medium
- High

### 4. Deadline Tracking
- Set task due dates.
- Identify overdue tasks.
- Track tasks due today.
- Organise activities around deadlines.

### 5. Dashboard and Productivity
- View task statistics.
- Monitor completed and pending tasks.
- Track overall productivity.
- Access task reminders and summary cards.

### 6. Search and Filtering
- Search for specific tasks.
- Filter tasks by category.
- Filter tasks by completion status.
- Sort tasks for easier organisation.

### 7. Calendar View
View and organise tasks according to their scheduled dates.

### 8. Notes
Add notes to support task planning and organisation.

### 9. Notifications and Reminders
SmartTask uses the browser Notification API to display task notifications.

The reminder system checks for overdue tasks and tasks due today while the application is open.

### 10. Data Management
- Automatically save tasks using browser Local Storage.
- Retain saved tasks after refreshing the page.
- Export task data as JSON.
- Import previously exported task data.
- Confirm data imports before replacing existing information.

### 11. Dark Mode
Switch between light and dark themes. The selected theme preference is saved locally.

## Technologies Used

SmartTask is built using:

- **HTML5** – Application structure.
- **CSS3** – Styling and responsive interface.
- **JavaScript** – Application functionality and interactions.
- **Local Storage API** – Local data persistence.
- **Browser Notification API** – Task notifications.

## Project Structure

```text
SmartTask/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Installation and Setup

SmartTask does not require a backend server or database installation.

### Requirements
- A modern web browser.
- Visual Studio Code (recommended).
- Live Server extension for Visual Studio Code.

### Running the Application

1. Download or clone the SmartTask project.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if it is not already installed.
4. Open `index.html`.
5. Right-click and select **Open with Live Server**.
6. SmartTask will open in your default browser.

## Data Storage

SmartTask uses the browser's Local Storage to save tasks and preferences.

This means:
- No account registration is required.
- No cloud database is required.
- Task data remains available after refreshing the page.
- Data is stored locally in the browser being used.

**Important:** Clearing browser storage or changing browsers may result in losing access to locally stored tasks. Export your data regularly to maintain a backup.

## Notifications

SmartTask uses browser notifications to alert users about relevant task deadlines.

Users may need to grant notification permission through their browser.

The application needs to remain open for its in-page reminder checks to run.

## Project Purpose

SmartTask was developed as a practical software development project to demonstrate skills in:

- Frontend web development.
- JavaScript programming.
- User interface design.
- DOM manipulation.
- Browser storage management.
- Task and data management.
- Responsive web application development.

## Future Improvements

Potential improvements include:

- User authentication.
- Cloud synchronisation.
- Cross-device task management.
- Advanced productivity analytics.
- Recurring tasks.
- Improved reminder scheduling.

## Author

**Developed as a personal software development project.**

## License

This project is currently provided for personal and educational purposes. A formal open-source licence has not yet been specified.
