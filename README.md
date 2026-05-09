# NC Merchant Leads Generator

A professional data engineering pipeline and CRM dashboard for automating commercial permit ingestion and lead management.

## Features

- **Automated Ingestion**: Daily scraping/ingestion of NC commercial permits.
- **Fuzzy Matching**: Advanced matching against North Carolina Secretary of State (SOS) filings to verify business legitimacy.
- **Real-time Notifications**: Discord integration for instant alerts on new qualified leads.
- **CRM Dashboard**: A high-performance, spreadsheet-like interface for managing lead pipelines, built with React and Vite.
- **Supabase Integration**: Robust data storage and real-time capabilities.
- **Task Scheduling**: Configured for Windows Task Scheduler for reliable background operation.

## Project Structure

- `/ingestors`: Python scripts for permit scraping and SOS matching.
- `/website`: React frontend for the Aegis Merchant CRM.
- `main.py`: Entry point for the lead generation pipeline.
- `database.py`: Supabase database interface.
- `notifier.py`: Discord notification logic.

## Getting Started

### Prerequisites

- Python 3.x
- Node.js (for the website)
- Supabase account
- Discord webhook (for notifications)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/a8h1r/NC-Merchant-leads-generator.git
   cd NC-Merchant-leads-generator
   ```

2. Set up the environment:
   - Copy `.env.example` to `.env`.
   - Fill in your Supabase, SOS, and Discord credentials.

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Install Website dependencies:
   ```bash
   cd website
   npm install
   ```

## Usage

- **Run Pipeline**: Use `run_leads.bat` to execute the daily lead generation cycle.
- **Launch CRM**: Run `npm run dev` inside the `website` directory.

## License

MIT
