# Viva Preparation Guide - DealHunt Project

## Table of Contents
1. [Frontend Technologies](#frontend-technologies)
2. [React Basics](#react-basics)
3. [Backend Technologies](#backend-technologies)
4. [Streamlit Basics](#streamlit-basics)
5. [Project-Specific Knowledge](#project-specific-knowledge)

---

## Frontend Technologies

### React Native
**What is React Native?**
- A mobile application framework developed by Facebook
- Allows building native mobile apps using JavaScript and React
- Write once, deploy to both iOS and Android
- Uses native components instead of web components

**Key Concepts:**
- **Components**: Reusable building blocks of UI
- **Props**: Data passed from parent to child components
- **State**: Component-specific data that can change over time
- **Hooks**: Functions that let you use state and lifecycle features in functional components

**Why React Native for DealHunt?**
- Cross-platform development (single codebase for iOS and Android)
- Native performance
- Large community and ecosystem
- Hot reloading for faster development
- Easy integration with native features

### Redux
**What is Redux?**
- A state management library for JavaScript applications
- Predictable state container
- Centralized store for application state

**Key Concepts:**
- **Store**: Holds the entire state of the application
- **Actions**: Plain objects describing what happened
- **Reducers**: Pure functions that specify how state changes in response to actions
- **Dispatch**: Method to send actions to the store
- **Selectors**: Functions to extract specific data from the store

**Redux Thunk**
- Middleware for Redux
- Allows writing action creators that return functions instead of actions
- Enables asynchronous operations (API calls, delays)

**Why Redux in DealHunt?**
- Manages complex state (user, subscription, search, streak, theme)
- Predictable state updates
- Easy debugging with Redux DevTools
- Centralized state management across components

### Expo
**What is Expo?**
- A framework and platform for universal React applications
- Provides a set of tools and services for React Native development
- Simplifies the development process

**Key Features:**
- Expo Go app for testing without building
- Over-the-air updates
- Easy access to device features (camera, location, vibration)
- Simplified build process for app stores

---

## React Basics

### Core Concepts

#### 1. Components
**Functional Components:**
```jsx
const MyComponent = (props) => {
  return <View><Text>Hello, {props.name}</Text></View>;
};
```

**Class Components:**
```jsx
class MyComponent extends React.Component {
  render() {
    return <View><Text>Hello, {this.props.name}</Text></View>;
  }
}
```

#### 2. JSX (JavaScript XML)
- Syntax extension for JavaScript
- Looks like HTML but is actually JavaScript
- Must have one parent element
- Can embed JavaScript expressions in curly braces

```jsx
const element = <Text>Hello, {user.name}</Text>;
```

#### 3. Props (Properties)
- Read-only data passed to components
- Parent to child communication
- Immutable

```jsx
// Parent
<Greeting name="John" />

// Child
const Greeting = (props) => {
  return <Text>Hello, {props.name}</Text>;
};
```

#### 4. State
- Component-specific mutable data
- Changes trigger re-render
- Managed with `useState` hook

```jsx
const [count, setCount] = useState(0);
```

#### 5. Hooks
- Functions that add features to functional components
- Can only be used in functional components
- Must be called at the top level

**Common Hooks:**

**useState:**
```jsx
const [value, setValue] = useState(initialValue);
```

**useEffect:**
```jsx
useEffect(() => {
  // Side effects (API calls, subscriptions)
  return () => {
    // Cleanup
  };
}, [dependencies]);
```

**useCallback:**
```jsx
const memoizedCallback = useCallback(() => {
  doSomething(a, b);
}, [a, b]);
```

**useMemo:**
```jsx
const memoizedValue = useMemo(() => computeExpensiveValue(a, b), [a, b]);
```

**useRef:**
```jsx
const refContainer = useRef(initialValue);
```

**useContext:**
```jsx
const value = useContext(MyContext);
```

#### 6. Lifecycle Methods (Class Components)
- `componentDidMount`: Runs after component mounts
- `componentDidUpdate`: Runs after component updates
- `componentWillUnmount`: Runs before component unmounts

Replaced by `useEffect` in functional components.

#### 7. Event Handling
```jsx
const handleClick = () => {
  console.log('Button clicked');
};

<TouchableOpacity onPress={handleClick}>
  <Text>Click me</Text>
</TouchableOpacity>
```

#### 8. Conditional Rendering
```jsx
{isLoggedIn ? <Dashboard /> : <Login />}
```

#### 9. Lists and Keys
```jsx
{items.map((item) => (
  <View key={item.id}>
    <Text>{item.name}</Text>
  </View>
))}
```

#### 10. Forms
```jsx
const [email, setEmail] = useState('');

const handleSubmit = () => {
  console.log(email);
};

<TextInput
  value={email}
  onChangeText={setEmail}
  placeholder="Enter email"
/>
<Button title="Submit" onPress={handleSubmit} />
```

### React Native Specific Components

**Core Components:**
- `View`: Container component (like div)
- `Text`: Text display component
- `Image`: Image display component
- `ScrollView`: Scrollable container
- `FlatList`: Efficient list rendering
- `TextInput`: Input field component
- `Button`: Button component
- `TouchableOpacity`: Touchable area with opacity feedback
- `ActivityIndicator`: Loading spinner
- `Modal`: Modal overlay
- `SafeAreaView`: Safe area aware container

**Navigation (React Navigation):**
- Stack Navigator
- Tab Navigator
- Drawer Navigator

```jsx
<Stack.Navigator>
  <Stack.Screen name="Home" component={HomeScreen} />
  <Stack.Screen name="Profile" component={ProfileScreen} />
</Stack.Navigator>
```

---

## Backend Technologies

### FastAPI
**What is FastAPI?**
- Modern, fast web framework for building APIs with Python
- Based on standard Python type hints
- Automatic documentation (Swagger UI, ReDoc)
- Built-in data validation with Pydantic

**Key Features:**
- Fast performance (on par with NodeJS and Go)
- Automatic API documentation
- Type hints for validation
- Async support
- Dependency injection

**Basic Structure:**
```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    price: float

@app.get("/")
def read_root():
    return {"message": "Hello World"}

@app.post("/items/")
def create_item(item: Item):
    return {"item": item}
```

**Why FastAPI for DealHunt?**
- Fast performance for API requests
- Automatic documentation reduces documentation overhead
- Type safety reduces bugs
- Async support for I/O operations
- Easy integration with PostgreSQL

### SQLAlchemy
**What is SQLAlchemy?**
- Python SQL toolkit and ORM (Object-Relational Mapping)
- Provides a set of high-level API for database operations
- Supports multiple database backends

**Key Concepts:**
- **ORM**: Maps Python classes to database tables
- **Models**: Python classes representing database tables
- **Sessions**: Manages database operations
- **Queries**: Methods to interact with database

**Basic Usage:**
```python
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    email = Column(String)

engine = create_engine("postgresql://user:pass@localhost/db")
Base.metadata.create_all(engine)

Session = sessionmaker(bind=engine)
session = Session()

# Create
user = User(name="John", email="john@example.com")
session.add(user)
session.commit()

# Read
users = session.query(User).all()

# Update
user.name = "Jane"
session.commit()

# Delete
session.delete(user)
session.commit()
```

**Why SQLAlchemy for DealHunt?**
- Database abstraction (works with PostgreSQL, MySQL, SQLite)
- ORM simplifies database operations
- Migration support with Alembic
- Relationship management (foreign keys)
- Query optimization

### PostgreSQL
**What is PostgreSQL?**
- Powerful, open-source object-relational database system
- ACID compliant
- Supports complex queries, JSON, and more

**Key Features:**
- Relational database with foreign keys
- Supports JSON/JSONB data types
- Advanced indexing
- Full-text search
- Replication and high availability

**Why PostgreSQL for DealHunt?**
- Robust and reliable
- Supports complex data structures (JSONB for usage_stats)
- Foreign key constraints for data integrity
- Excellent performance with proper indexing
- Open-source and free

### Pydantic
**What is Pydantic?**
- Data validation library using Python type annotations
- Automatic data parsing and validation
- JSON serialization/deserialization

**Basic Usage:**
```python
from pydantic import BaseModel, EmailStr

class User(BaseModel):
    name: str
    email: EmailStr
    age: int = 0

user = User(name="John", email="john@example.com")
```

**Why Pydantic for DealHunt?**
- Automatic request validation
- Type safety
- Automatic API documentation
- Reduces validation code

### Firebase Authentication
**What is Firebase Auth?**
- Google's authentication service
- Supports multiple authentication methods (email/password, Google, Apple, etc.)
- Secure token-based authentication

**Key Features:**
- Email/password authentication
- OAuth providers (Google, Apple, Facebook)
- Phone authentication
- Anonymous authentication
- Secure token management

**Why Firebase Auth for DealHunt?**
- Easy integration with React Native
- Secure authentication
- No need to manage password hashing
- Built-in OAuth support
- Scalable

### Razorpay
**What is Razorpay?**
- Payment gateway for India
- Supports multiple payment methods (cards, UPI, wallets, net banking)
- Secure payment processing

**Integration with DealHunt:**
- Payment processing for subscriptions
- Webhooks for payment status updates
- Refund processing

---

## Streamlit Basics

### What is Streamlit?
- Open-source Python framework for creating web apps
- Turns data scripts into shareable web apps
- No front-end knowledge required
- Rapid prototyping and deployment

### Key Features
- Simple Python API
- Automatic UI generation
- Real-time updates
- State management
- Deployment to Streamlit Cloud

### Basic Structure

#### 1. Installation
```bash
pip install streamlit
```

#### 2. Running Streamlit
```bash
streamlit run app.py
```

#### 3. Basic App
```python
import streamlit as st

st.title("My First App")
st.write("Hello, World!")

name = st.text_input("Enter your name")
st.write(f"Hello, {name}!")
```

### Input Fields

#### Text Input
```python
name = st.text_input("Enter your name")
```

#### Number Input
```python
age = st.number_input("Enter your age", min_value=0, max_value=120)
```

#### Text Area
```python
message = st.text_area("Enter your message")
```

#### Select Box
```python
option = st.selectbox("Choose an option", ["Option 1", "Option 2", "Option 3"])
```

#### Multi-select
```python
options = st.multiselect("Select options", ["A", "B", "C", "D"])
```

#### Checkbox
```python
agree = st.checkbox("I agree")
```

#### Radio Button
```python
choice = st.radio("Choose", ["A", "B", "C"])
```

#### Slider
```python
value = st.slider("Select value", 0, 100)
```

#### Date Input
```python
date = st.date_input("Select date")
```

#### Time Input
```python
time = st.time_input("Select time")
```

#### File Uploader
```python
file = st.file_uploader("Upload file", type=["csv", "xlsx"])
```

### Display Elements

#### Text Display
```python
st.title("Title")
st.header("Header")
st.subheader("Subheader")
st.text("Plain text")
st.markdown("**Markdown** text")
st.write("Generic write")
```

#### Data Display
```python
st.dataframe(df)  # Display DataFrame
st.table(df)      # Display static table
st.json(data)     # Display JSON
st.code("print('hello')")  # Display code
```

#### Metrics
```python
st.metric("Label", "Value", "Delta")
```

#### Progress Bar
```python
import time
progress_bar = st.progress(0)
for i in range(100):
    progress_bar.progress(i + 1)
    time.sleep(0.01)
```

#### Charts
```python
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 100)
y = np.sin(x)

fig, ax = plt.subplots()
ax.plot(x, y)
st.pyplot(fig)
```

#### Images
```python
st.image("image.jpg")
```

#### Video
```python
st.video("video.mp4")
```

#### Audio
```python
st.audio("audio.mp3")
```

### Layout

#### Columns
```python
col1, col2 = st.columns(2)

with col1:
    st.write("Column 1")

with col2:
    st.write("Column 2")
```

#### Tabs
```python
tab1, tab2, tab3 = st.tabs(["Tab 1", "Tab 2", "Tab 3"])

with tab1:
    st.write("Content for tab 1")

with tab2:
    st.write("Content for tab 2")
```

#### Sidebar
```python
with st.sidebar:
    st.title("Sidebar")
    option = st.selectbox("Menu", ["Option 1", "Option 2"])
```

#### Expander
```python
with st.expander("Click to expand"):
    st.write("Hidden content")
```

### State Management

#### Session State
```python
if "count" not in st.session_state:
    st.session_state.count = 0

if st.button("Increment"):
    st.session_state.count += 1

st.write(f"Count: {st.session_state.count}")
```

### Forms

#### Form with Submit Button
```python
with st.form("my_form"):
    name = st.text_input("Name")
    email = st.text_input("Email")
    submitted = st.form_submit_button("Submit")

    if submitted:
        st.write(f"Name: {name}, Email: {email}")
```

### Caching

#### Function Caching
```python
@st.cache_data
def expensive_computation(x):
    return x * x
```

#### Resource Caching
```python
@st.cache_resource
def get_database_connection():
    return create_connection()
```

### Benefits of Streamlit

1. **Rapid Development**
   - Build apps in minutes, not hours
   - No HTML/CSS/JavaScript required
   - Focus on Python logic

2. **Easy to Learn**
   - Simple API
   - Python knowledge is sufficient
   - Great for data scientists and analysts

3. **Automatic UI**
   - Streamlit generates UI from Python code
   - Responsive design
   - Mobile-friendly

4. **Real-time Updates**
   - Apps update automatically when code changes
   - Interactive widgets trigger re-runs
   - No need for manual refresh

5. **State Management**
   - Built-in session state
   - Persistent across re-runs
   - Easy to implement

6. **Deployment**
   - One-click deployment to Streamlit Cloud
   - Free hosting option
   - Easy sharing with stakeholders

7. **Integration**
   - Works with popular libraries (pandas, matplotlib, plotly)
   - Database connectivity
   - API integration

8. **Community**
   - Large and growing community
- Many examples and templates
- Active development

### Streamlit in DealHunt

**Potential Use Cases:**
- Admin dashboard for monitoring user activity
- Analytics dashboard for search statistics
- Revenue and subscription analytics
- Product inventory management
- User management interface

**Example Admin Dashboard:**
```python
import streamlit as st
import pandas as pd
import plotly.express as px

st.title("DealHunt Admin Dashboard")

# Sidebar
with st.sidebar:
    st.title("Navigation")
    page = st.selectbox("Select Page", ["Users", "Products", "Analytics"])

if page == "Users":
    st.subheader("User Statistics")
    # Display user data
    st.metric("Total Users", "1000", "+50")
    st.metric("Active Users", "750", "+25")

elif page == "Products":
    st.subheader("Product Management")
    # Display product table
    df = pd.DataFrame({
        "Product": ["iPhone", "Samsung", "Pixel"],
        "Price": [999, 799, 699],
        "Stock": [50, 30, 20]
    })
    st.dataframe(df)

elif page == "Analytics":
    st.subheader("Search Analytics")
    # Display charts
    fig = px.line(x=["Mon", "Tue", "Wed", "Thu", "Fri"], 
                  y=[100, 150, 200, 180, 220],
                  title="Daily Searches")
    st.plotly_chart(fig)
```

---

## Project-Specific Knowledge

### DealHunt Architecture

**Frontend Stack:**
- React Native (mobile app)
- Redux (state management)
- Redux Thunk (async actions)
- Expo (development platform)
- React Navigation (navigation)
- Firebase Authentication (auth)

**Backend Stack:**
- FastAPI (web framework)
- PostgreSQL (database)
- SQLAlchemy (ORM)
- Pydantic (validation)
- Razorpay (payments)

**Key Features:**
1. Product search across multiple platforms
2. Price comparison
3. Watchlist functionality
4. Subscription management
5. Streak gamification
6. Referral system
7. Search usage tracking

### Database Schema

**Main Tables:**
- users (user accounts)
- products (product information)
- watchlist (user's saved products)
- search_history (search queries)
- subscriptions (user subscriptions)
- transactions (payment records)
- streaks (user streak data)
- referrals (referral relationships)
- usage_stats (search usage tracking)
- plans (subscription plans)
- categories (product categories)

### API Endpoints

**Authentication:**
- POST /api/v1/auth/signup-public
- POST /api/v1/auth/login
- POST /api/v1/auth/refresh
- POST /api/v1/auth/logout

**Search:**
- POST /api/v1/search
- POST /api/v1/search-by-url

**User:**
- GET /api/v1/users/me
- PUT /api/v1/users/me

**Subscription:**
- GET /api/v1/subscriptions/plans
- GET /api/v1/subscriptions/status
- POST /api/v1/subscriptions/create

**Streak:**
- POST /api/v1/streak/check-in
- GET /api/v1/streak/status

### Common Viva Questions

**Frontend:**
1. What is the difference between React and React Native?
2. How does Redux work?
3. What are React hooks and why are they used?
4. How do you handle navigation in React Native?
5. What is the purpose of Redux Thunk?

**Backend:**
1. Why did you choose FastAPI over Flask/Django?
2. How does SQLAlchemy ORM work?
3. What is the difference between SQL and NoSQL databases?
4. How do you handle authentication in your application?
5. What is Pydantic and why is it useful?

**General:**
1. Explain the architecture of your application
2. How do you handle state management?
3. What is the purpose of your application?
4. How do you ensure data security?
5. What are the benefits of your application?

---

## Tips for Viva

1. **Know Your Basics**: Be comfortable with core concepts of React, Redux, FastAPI, and database operations.

2. **Explain Your Choices**: Be ready to explain why you chose specific technologies (React Native, FastAPI, PostgreSQL).

3. **Know Your Project**: Understand the flow of data in your application, from user input to database storage.

4. **Be Specific**: When answering, use examples from your project to illustrate concepts.

5. **Stay Calm**: Take your time to think before answering. It's okay to say you need a moment.

6. **Be Honest**: If you don't know something, admit it rather than guessing.

7. **Practice**: Practice explaining your project and concepts aloud.

8. **Ask Questions**: If you're unsure about what's being asked, ask for clarification.

---

**Good luck with your viva!**
