# Faculty Information Database Setup

## Tables Required

Run the SQL script `faculty_schema.sql` to create the necessary tables:

1. **faculty** - Stores faculty information
   - id (Primary Key)
   - name (VARCHAR)
   - designation (VARCHAR)
   - profile_picture (VARCHAR) - Path to uploaded image
   - status (ENUM: 'pending', 'approved', 'rejected')
   - created_by (Foreign Key to users table)
   - approved_by (Foreign Key to users table)
   - created_at, updated_at (Timestamps)

2. **faculty_change_logs** - Tracks all changes to faculty records
   - id (Primary Key)
   - faculty_id (Foreign Key to faculty table)
   - action (ENUM: 'create', 'update', 'delete', 'approve', 'reject')
   - changed_by (Foreign Key to users table)
   - old_data (JSON) - Previous state
   - new_data (JSON) - New state
   - ip_address, user_agent - Audit information
   - created_at (Timestamp)

## Setup Instructions

1. Make sure you have MySQL running and the database `manet_db` exists
2. Run the SQL script:
   ```sql
   source server/database/faculty_schema.sql;
   ```
   Or copy and paste the SQL commands into your MySQL client

3. Ensure the following directories exist (they will be created automatically):
   - `server/uploads/faculty/` - For storing faculty profile pictures
   - `server/temp/` - For temporary CSV export files

## Academic Calendar Tables

Run `academic_calendar_schema.sql` to create the metadata, entries, pending, and logs tables used by the dynamic academic calendar module. The calendar stores column configuration as JSON and keeps coordinator edits in a pending queue until superadmin approval.

## Features

- **Approval Workflow**: Web coordinators create/update faculty as "pending", superadmin approves
- **Change Logging**: All changes are logged with user, IP, timestamp, and before/after data
- **Image Processing**: Images are automatically resized to 118x118 and converted to WebP
- **Import/Export**: CSV import and export functionality for bulk operations
- **Role-based Access**: Different permissions for superadmin vs web_coordinator across faculty and academic calendar modules

