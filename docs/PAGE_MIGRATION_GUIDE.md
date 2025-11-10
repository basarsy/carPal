# Page Migration Guide

This guide shows you exactly how to update each page to use the real backend API instead of mock data.

## Quick Reference: Import Changes

**OLD (Remove these):**
```typescript
import { mockTasks, mockVehicleMakes, mockVehicleModels } from '@/lib/mockData';
```

**NEW (Add these):**
```typescript
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/useAuth';
```

---

## 1. Tasks Page (`src/pages/Tasks.tsx`)

### Current (with mock data):
```typescript
import { mockTasks } from '@/lib/mockData';

function Tasks() {
  const [tasks, setTasks] = useState(mockTasks);
  
  return (
    <div>
      {tasks.map(task => <TaskCard key={task.id} task={task} />)}
    </div>
  );
}
```

### Updated (with real API):
```typescript
import { trpc } from '@/lib/trpc';

function Tasks() {
  const { data: tasks, isLoading, error } = trpc.task.getAll.useQuery();
  
  if (isLoading) return <div>Loading tasks...</div>;
  if (error) return <div>Error loading tasks: {error.message}</div>;
  if (!tasks) return <div>No tasks found</div>;
  
  return (
    <div>
      {tasks.map(task => <TaskCard key={task.id} task={task} />)}
    </div>
  );
}
```

---

## 2. Task Detail Page (`src/pages/TaskDetail.tsx`)

### Current:
```typescript
import { mockTasks } from '@/lib/mockData';
import { useParams } from 'react-router-dom';

function TaskDetail() {
  const { slug } = useParams();
  const task = mockTasks.find(t => t.slug === slug);
  
  if (!task) return <div>Task not found</div>;
  
  return <div>...</div>;
}
```

### Updated:
```typescript
import { trpc } from '@/lib/trpc';
import { useParams } from 'react-router-dom';

function TaskDetail() {
  const { slug } = useParams();
  const { data: task, isLoading } = trpc.task.getBySlug.useQuery(
    { slug: slug! },
    { enabled: !!slug }
  );
  
  if (isLoading) return <div>Loading...</div>;
  if (!task) return <div>Task not found</div>;
  
  return (
    <div>
      <h1>{task.title}</h1>
      <p>{task.description}</p>
      
      {/* Steps */}
      {task.steps.map(step => (
        <div key={step.id}>
          <h3>{step.stepNumber}. {step.title}</h3>
          <p>{step.description}</p>
          {step.warning && <div className="warning">{step.warning}</div>}
        </div>
      ))}
      
      {/* Parts */}
      {task.parts.map(taskPart => (
        <div key={taskPart.id}>
          <h4>{taskPart.part.name}</h4>
          <p>Quantity: {taskPart.quantity}</p>
          {taskPart.part.brands.map(brand => (
            <div key={brand.id}>
              {brand.brandName} - ${brand.price}
            </div>
          ))}
        </div>
      ))}
      
      {/* Tools */}
      {task.tools.map(taskTool => (
        <div key={taskTool.id}>
          {taskTool.tool.name}
          {taskTool.isOptional && ' (Optional)'}
        </div>
      ))}
    </div>
  );
}
```

---

## 3. Garage Page (`src/pages/Garage.tsx`)

### Current:
```typescript
function Garage() {
  const [vehicles, setVehicles] = useState([]);
  
  return <div>{/* Mock vehicles */}</div>;
}
```

### Updated:
```typescript
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

function Garage() {
  const { isAuthenticated } = useAuth();
  const { data: vehicles, isLoading } = trpc.vehicle.getGarage.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  
  const deleteMutation = trpc.vehicle.deleteVehicle.useMutation({
    onSuccess: () => {
      toast.success('Vehicle removed');
      // Refetch vehicles
      utils.vehicle.getGarage.invalidate();
    },
  });
  
  const setPrimaryMutation = trpc.vehicle.setPrimary.useMutation({
    onSuccess: () => {
      toast.success('Primary vehicle updated');
      utils.vehicle.getGarage.invalidate();
    },
  });
  
  if (!isAuthenticated) {
    return <div>Please log in to view your garage</div>;
  }
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      {vehicles?.length === 0 ? (
        <div>
          <p>Your garage is empty</p>
          <Link to="/garage/add">Add your first vehicle</Link>
        </div>
      ) : (
        vehicles?.map(vehicle => (
          <div key={vehicle.id} className="vehicle-card">
            <h3>
              {vehicle.trim.year.year} {vehicle.trim.year.model.make.name}{' '}
              {vehicle.trim.year.model.name} {vehicle.trim.name}
            </h3>
            {vehicle.nickname && <p>{vehicle.nickname}</p>}
            {vehicle.mileage && <p>{vehicle.mileage.toLocaleString()} miles</p>}
            {vehicle.isPrimary && <span className="badge">Primary</span>}
            
            <button onClick={() => setPrimaryMutation.mutate({ vehicleId: vehicle.id })}>
              Set as Primary
            </button>
            <button onClick={() => deleteMutation.mutate({ vehicleId: vehicle.id })}>
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}
```

---

## 4. Add Vehicle Page (`src/pages/AddVehicle.tsx`)

### Updated (Step-by-step):
```typescript
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function AddVehicle() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedMakeId, setSelectedMakeId] = useState('');
  const [selectedModelId, setSelectedModelId] = useState('');
  const [selectedYearId, setSelectedYearId] = useState('');
  const [selectedTrimId, setSelectedTrimId] = useState('');
  
  // Step 1: Get Makes
  const { data: makes, isLoading: makesLoading } = trpc.vehicle.getMakes.useQuery();
  
  // Step 2: Get Models (only when make is selected)
  const { data: models } = trpc.vehicle.getModels.useQuery(
    { makeId: selectedMakeId },
    { enabled: !!selectedMakeId }
  );
  
  // Step 3: Get Years
  const { data: years } = trpc.vehicle.getYears.useQuery(
    { modelId: selectedModelId },
    { enabled: !!selectedModelId }
  );
  
  // Step 4: Get Trims
  const { data: trims } = trpc.vehicle.getTrims.useQuery(
    { yearId: selectedYearId },
    { enabled: !!selectedYearId }
  );
  
  // Add to garage mutation
  const addVehicle = trpc.vehicle.addToGarage.useMutation({
    onSuccess: () => {
      toast.success('Vehicle added to garage!');
      navigate('/garage');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const handleSubmit = (nickname?: string, mileage?: number) => {
    addVehicle.mutate({
      trimId: selectedTrimId,
      nickname,
      mileage,
      isPrimary: false,
    });
  };
  
  return (
    <div>
      {step === 1 && (
        <div>
          <h2>Select Make</h2>
          {makesLoading ? (
            <div>Loading makes...</div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {makes?.map(make => (
                <button
                  key={make.id}
                  onClick={() => {
                    setSelectedMakeId(make.id);
                    setStep(2);
                  }}
                  className="card"
                >
                  {make.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      
      {step === 2 && (
        <div>
          <h2>Select Model</h2>
          <button onClick={() => setStep(1)}>← Back</button>
          <div className="grid grid-cols-3 gap-4">
            {models?.map(model => (
              <button
                key={model.id}
                onClick={() => {
                  setSelectedModelId(model.id);
                  setStep(3);
                }}
                className="card"
              >
                {model.name}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {step === 3 && (
        <div>
          <h2>Select Year</h2>
          <button onClick={() => setStep(2)}>← Back</button>
          <select
            onChange={(e) => {
              setSelectedYearId(e.target.value);
              setStep(4);
            }}
            className="w-full"
          >
            <option value="">Choose year...</option>
            {years?.map(year => (
              <option key={year.id} value={year.id}>
                {year.year}
              </option>
            ))}
          </select>
        </div>
      )}
      
      {step === 4 && (
        <div>
          <h2>Select Trim</h2>
          <button onClick={() => setStep(3)}>← Back</button>
          <div>
            {trims?.map(trim => (
              <button
                key={trim.id}
                onClick={() => {
                  setSelectedTrimId(trim.id);
                  setStep(5);
                }}
                className="card"
              >
                <h3>{trim.name}</h3>
                <p>{trim.engine}</p>
                <p>{trim.transmission}</p>
                <p>{trim.drivetrain}</p>
              </button>
            ))}
          </div>
        </div>
      )}
      
      {step === 5 && (
        <div>
          <h2>Add Details (Optional)</h2>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleSubmit(
              formData.get('nickname') as string,
              Number(formData.get('mileage'))
            );
          }}>
            <input name="nickname" placeholder="Nickname (optional)" />
            <input name="mileage" type="number" placeholder="Mileage (optional)" />
            <button type="submit">Add to Garage</button>
          </form>
        </div>
      )}
    </div>
  );
}
```

---

## 5. Login Page (`src/pages/Login.tsx`)

### Updated:
```typescript
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      // Auto redirects to /dashboard on success
    } catch (error) {
      // Error handled by useAuth hook
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="max-w-md mx-auto mt-10">
      <h1>Sign In</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p>
        Don't have an account? <Link to="/register">Sign up</Link>
      </p>
    </div>
  );
}
```

---

## 6. Register Page (`src/pages/Register.tsx`)

### Updated:
```typescript
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register(email, password, name);
      // Auto redirects to /dashboard on success
    } catch (error) {
      // Error handled by useAuth hook
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="max-w-md mx-auto mt-10">
      <h1>Create Account</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
```

---

## 7. Dashboard Page (`src/pages/Dashboard.tsx`)

### Updated:
```typescript
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Link } from 'react-router-dom';

function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const { data: vehicles } = trpc.vehicle.getGarage.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: tasks } = trpc.task.getAll.useQuery();
  
  const primaryVehicle = vehicles?.find(v => v.isPrimary);
  
  if (!isAuthenticated) {
    return (
      <div>
        <h1>Welcome to CarPal</h1>
        <Link to="/login">Sign in</Link> to get started
      </div>
    );
  }
  
  return (
    <div>
      <h1>Welcome back, {user?.name}!</h1>
      
      {primaryVehicle ? (
        <div className="card">
          <h2>Your Vehicle</h2>
          <p>
            {primaryVehicle.trim.year.year}{' '}
            {primaryVehicle.trim.year.model.make.name}{' '}
            {primaryVehicle.trim.year.model.name}{' '}
            {primaryVehicle.trim.name}
          </p>
          <Link to="/garage">View Garage →</Link>
        </div>
      ) : (
        <div className="card">
          <h2>No Vehicle Added</h2>
          <Link to="/garage/add">Add your first vehicle →</Link>
        </div>
      )}
      
      <div>
        <h2>Recommended Tasks</h2>
        <div className="grid grid-cols-3 gap-4">
          {tasks?.slice(0, 6).map(task => (
            <Link key={task.id} to={`/tasks/${task.slug}`} className="card">
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <span className="badge">{task.difficulty}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
```

---

## 8. Search Page (`src/pages/Search.tsx`)

### Updated:
```typescript
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { Link } from 'react-router-dom';

function Search() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  
  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);
  
  const { data: results, isLoading } = trpc.task.search.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length > 0 }
  );
  
  return (
    <div>
      <input
        type="search"
        placeholder="Search tasks..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full"
      />
      
      {isLoading && <div>Searching...</div>}
      
      {results && (
        <div>
          <h2>{results.length} results for "{debouncedQuery}"</h2>
          <div className="space-y-4">
            {results.map(task => (
              <Link key={task.id} to={`/tasks/${task.slug}`} className="card">
                <h3>{task.title}</h3>
                <p>{task.description}</p>
                <div className="flex gap-2">
                  <span className="badge">{task.difficulty}</span>
                  <span className="badge">{task.category.name}</span>
                  <span className="badge">{task.estimatedTime} min</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
      
      {results?.length === 0 && (
        <div>
          <p>No results found for "{debouncedQuery}"</p>
          <Link to="/tasks">Browse all tasks →</Link>
        </div>
      )}
    </div>
  );
}
```

---

## 9. Header Component (`src/components/Header.tsx`)

### Add user menu:
```typescript
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';

function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <header>
      <Link to="/">CarPal</Link>
      <nav>
        <Link to="/tasks">Browse Tasks</Link>
        {isAuthenticated && <Link to="/garage">My Garage</Link>}
        <Link to="/search">Search</Link>
      </nav>
      <div>
        {isAuthenticated ? (
          <div className="dropdown">
            <button>{user?.name}</button>
            <div className="dropdown-menu">
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/garage">My Garage</Link>
              <button onClick={logout}>Sign Out</button>
            </div>
          </div>
        ) : (
          <>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Get Started</Link>
          </>
        )}
      </div>
    </header>
  );
}
```

---

## Common Patterns

### Loading States:
```typescript
if (isLoading) return <div className="spinner">Loading...</div>;
```

### Error States:
```typescript
if (error) return <div className="error">Error: {error.message}</div>;
```

### Empty States:
```typescript
if (!data || data.length === 0) {
  return <div className="empty-state">No data available</div>;
}
```

### Mutations with Invalidation:
```typescript
const utils = trpc.useUtils();

const mutation = trpc.vehicle.addToGarage.useMutation({
  onSuccess: () => {
    // Refetch garage data
    utils.vehicle.getGarage.invalidate();
    toast.success('Success!');
  },
});
```

---

## Testing Your Changes

1. **Start the backend:**
   ```bash
   npm run server
   ```

2. **Start the frontend:**
   ```bash
   npm run dev
   ```

3. **Test each page:**
   - Go to http://localhost:8080
   - Create account (register page)
   - Add a vehicle (garage/add)
   - Browse tasks (/tasks)
   - View task details (/tasks/oil-change)
   - Search for tasks (/search)

4. **Check browser console for errors**

---

## Migration Checklist

- [ ] Remove all `mockData` imports
- [ ] Update Tasks page to use `trpc.task.getAll.useQuery()`
- [ ] Update TaskDetail to use `trpc.task.getBySlug.useQuery()`
- [ ] Update Garage to use `trpc.vehicle.getGarage.useQuery()`
- [ ] Update AddVehicle with step-by-step API calls
- [ ] Update Login to use `useAuth().login`
- [ ] Update Register to use `useAuth().register`
- [ ] Update Dashboard to show real user data
- [ ] Update Search to use `trpc.task.search.useQuery()`
- [ ] Update Header with user menu and auth state
- [ ] Test all pages work end-to-end
- [ ] Test authentication flow
- [ ] Test adding/removing vehicles
- [ ] Test browsing and searching tasks

---

## Pro Tips

1. **Use React Query DevTools:**
   ```typescript
   import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
   
   // Add to App.tsx
   <ReactQueryDevtools initialIsOpen={false} />
   ```

2. **Handle loading states gracefully:**
   - Show skeleton loaders instead of "Loading..."
   - Use optimistic updates for better UX

3. **Cache data effectively:**
   - React Query automatically caches for 5 minutes (we set this in App.tsx)
   - Use `invalidate()` to refetch after mutations

4. **Type safety:**
   - Let TypeScript help you! If you see type errors, fix them.
   - The types come directly from your backend schema.

---

**Start with the Tasks page - it's the simplest!** Once that works, the rest will follow the same pattern.

