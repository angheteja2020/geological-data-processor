# Geological Data Processor

A web application for processing geological data from Excel files. This tool reads `.xlsx` files containing structural geology measurements and automatically separates them into individual CSV files based on measurement type.

![Geological Data Processor](https://img.shields.io/badge/React-18.3.1-blue)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8)
![Vite](https://img.shields.io/badge/Vite-5.4.2-646cff)

## Features

- 📊 Upload Excel files (.xlsx) with geological data
- 🔄 Automatic data sorting by Type (A-Z)
- 📁 Generate separate CSV files for each structure type:
  - `bedding.csv`
  - `fault.csv`
  - `joint.csv`
- 📈 Visual summary showing record counts for each type
- ⬇️ Download files individually or all at once
- ✨ Modern, responsive user interface

## Required Excel Format

Your Excel file must contain three columns:

| Column Name    | Description                          |
|---------------|--------------------------------------|
| Dip           | Dip angle measurement                |
| Dip Direction | Direction of dip measurement         |
| Type          | Structure type (bedding/fault/joint) |

### Example:

| Dip | Dip Direction | Type    |
|-----|---------------|---------|
| 45  | 120           | bedding |
| 60  | 90            | fault   |
| 30  | 180           | joint   |

## Technologies Used

- **React 18.3.1** - UI framework
- **Vite 5.4.2** - Build tool and dev server
- **Tailwind CSS v4** - Styling
- **SheetJS (xlsx)** - Excel file processing
- **PapaParse** - CSV generation
- **Lucide React** - Icons

## Installation

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd geological-data-processor
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

1. **Upload File**: Click on the upload area or drag and drop your `.xlsx` file
2. **Processing**: The app automatically processes your data and sorts it by type
3. **Review**: Check the summary cards showing the number of records for each type
4. **Download**: 
   - Click "Download All" to get all three CSV files at once
   - Click individual buttons to download specific CSV files

## Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
geological-data-processor/
├── src/
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # Application entry point
│   └── index.css        # Tailwind CSS imports
├── public/              # Static assets
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── package.json         # Project dependencies
└── README.md           # Project documentation
```

## Output Format

Each generated CSV file contains only two columns:

```csv
Dip,Dip Direction
45,120
50,135
```

## Error Handling

The application handles various error cases:

- Empty files
- Missing required columns
- Invalid file formats
- Files with incorrect structure

Error messages are displayed clearly in the UI to guide users.

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

If you encounter any issues or have questions, please open an issue in the repository.

---

**Note**: This application processes files entirely in the browser. No data is sent to any server, ensuring your geological data remains private and secure.