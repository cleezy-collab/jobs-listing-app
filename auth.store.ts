import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, tap, catchError, of, delay } from 'rxjs';
import { tapResponse } from '@ngrx/operators';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    login: rxMethod<{ email: string; password: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, error: null })),
        delay(1000), // Simulate API call
        tapResponse({
          next: ({ email, password }) => {
            // Mock authentication - in real app, this would be an API call
            if (email === 'demo@example.com' && password === 'password') {
              const user: User = { id: '1', name: 'Demo User', email };
              const token = 'mock-jwt-token';
              
              localStorage.setItem('auth_token', token);
              localStorage.setItem('user', JSON.stringify(user));
              
              patchState(store, { user, token, isLoading: false, error: null });
            } else {
              patchState(store, { 
                isLoading: false, 
                error: 'Invalid email or password' 
              });
            }
          },
          error: (error) => {
            patchState(store, { 
              isLoading: false, 
              error: 'Login failed. Please try again.' 
            });
          }
        })
      )
    ),
    
    register: rxMethod<{ name: string; email: string; password: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, error: null })),
        delay(1000), // Simulate API call
        tapResponse({
          next: ({ name, email, password }) => {
            // Mock registration
            if (email && password && name) {
              const user: User = { id: Math.random().toString(), name, email };
              const token = 'mock-jwt-token';
              
              localStorage.setItem('auth_token', token);
              localStorage.setItem('user', JSON.stringify(user));
              
              patchState(store, { user, token, isLoading: false, error: null });
            } else {
              patchState(store, { 
                isLoading: false, 
                error: 'Registration failed' 
              });
            }
          },
          error: (error) => {
            patchState(store, { 
              isLoading: false, 
              error: 'Registration failed. Please try again.' 
            });
          }
        })
      )
    ),
    
    logout: () => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      patchState(store, { user: null, token: null, error: null });
    },
    
    initialize: () => {
      const token = localStorage.getItem('auth_token');
      const userStr = localStorage.getItem('user');
      
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          patchState(store, { user, token });
        } catch (e) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
        }
      }
    }
  }))
);