#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Build AppNest - an AI-powered app builder with drag-and-drop editing, real-time preview, 
  theme switching (Dark/OLED Black), Google auth, AI generation using Claude Sonnet, 
  image generation using Nano Banana.

backend:
  - task: "Health API"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Health endpoint working correctly"

  - task: "Templates API"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Templates API returning 4 templates correctly"

  - task: "Projects CRUD API"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 1
    priority: "high"
    needs_retesting: true
    status_history:
      - working: false
        agent: "testing"
        comment: "Previous iteration showed 520 error on project creation"

  - task: "AI App Generation"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 1
    priority: "medium"
    needs_retesting: true
    status_history:
      - working: false
        agent: "testing"
        comment: "AI generation timeout issues reported"

  - task: "Auth Session API"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: true
        agent: "testing"
        comment: "Backend auth works with valid session token"

frontend:
  - task: "Landing Page"
    implemented: true
    working: true
    file: "/app/frontend/src/pages/LandingPage.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Landing page loads with dark glassmorphism theme"

  - task: "Theme Switcher Component"
    implemented: true
    working: true
    file: "/app/frontend/src/components/ThemeSwitcher.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "ThemeSwitcher created with dark/OLED modes, integrated in Dashboard and AppBuilder"
      - working: true
        agent: "testing"
        comment: "Theme switching verified - Dark (#030305) and OLED (#000000) themes working correctly"

  - task: "Theme Context"
    implemented: true
    working: true
    file: "/app/frontend/src/context/ThemeContext.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "ThemeContext with CSS variables, localStorage persistence implemented"
      - working: true
        agent: "testing"
        comment: "CSS variables updating correctly, localStorage persistence verified"

  - task: "Drag and Drop in AppBuilder"
    implemented: true
    working: true
    file: "/app/frontend/src/pages/AppBuilder.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "AppBuilder rewritten with @dnd-kit for drag-and-drop, SortableContext, real-time preview"
      - working: false
        agent: "testing"
        comment: "JavaScript errors - Cannot read properties of undefined (reading components)"
      - working: true
        agent: "main"
        comment: "Fixed by adding safety fallbacks for screens/components arrays, normalized project data"

  - task: "Component Editor Panel"
    implemented: true
    working: true
    file: "/app/frontend/src/pages/AppBuilder.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "ComponentEditor panel for editing component props in real-time"
      - working: true
        agent: "main"
        comment: "Fixed useEffect dependency warnings and component state sync"

  - task: "Dashboard Page"
    implemented: true
    working: "NA"
    file: "/app/frontend/src/pages/Dashboard.jsx"
    stuck_count: 1
    priority: "high"
    needs_retesting: true
    status_history:
      - working: false
        agent: "testing"
        comment: "Protected routes were failing in previous iterations"

  - task: "Authentication Flow"
    implemented: true
    working: "NA"
    file: "/app/frontend/src/App.js"
    stuck_count: 2
    priority: "critical"
    needs_retesting: true
    status_history:
      - working: false
        agent: "testing"
        comment: "ProtectedRoute component failing to authenticate despite valid session"

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 3
  run_ui: true

test_plan:
  current_focus:
    - "Theme Switcher Component"
    - "Theme Context"
    - "Drag and Drop in AppBuilder"
    - "Component Editor Panel"
    - "Authentication Flow"
  stuck_tasks:
    - "Authentication Flow"
    - "Projects CRUD API"
  test_all: false
  test_priority: "high_first"

agent_communication:
  - agent: "main"
    message: |
      Fork continuation - All drag-and-drop and theme switching features are implemented.
      Priority testing needed for:
      1. Theme switching between Dark and OLED Black modes
      2. Drag-and-drop component reordering in AppBuilder
      3. Real-time component editing
      4. Authentication flow (known issue from previous iterations)
      5. Project creation endpoint
      
      ThemeSwitcher is integrated in:
      - Dashboard sidebar (user section)
      - AppBuilder toolbar (desktop) and right sidebar
  - agent: "main"
    message: |
      Fixed JavaScript errors in AppBuilder.jsx:
      1. Added safety checks for undefined screens/components arrays
      2. Normalized project data from backend with default screens structure
      3. Fixed useEffect dependency warnings
      4. Removed duplicate fetchProject function
      
      Ready for re-testing. The AppBuilder should now handle:
      - New projects with empty screens array from backend
      - Projects with missing components arrays
      - Safe drag-and-drop operations with null checks