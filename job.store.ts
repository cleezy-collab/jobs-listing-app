import { signalStore, withState, withMethods, patchState, withComputed } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { pipe, switchMap, tap, catchError, of, debounceTime, distinctUntilChanged } from 'rxjs';
import { tapResponse } from '@ngrx/operators';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  datePosted: string;
  description: string;
  fullDescription?: string;
  requirements?: string[];
  salary?: string;
  type?: string;
}

export interface JobState {
  jobs: Job[];
  filteredJobs: Job[];
  loading: boolean;
  error: string | null;
  filters: {
    title: string;
    location: string;
  };
  pagination: {
    page: number;
    perPage: number;
    hasMore: boolean;
  };
  appliedJobs: Set<string>;
  savedJobs: Set<string>;
}

const initialState: JobState = {
  jobs: [],
  filteredJobs: [],
  loading: false,
  error: null,
  filters: {
    title: '',
    location: ''
  },
  pagination: {
    page: 1,
    perPage: 6,
    hasMore: true
  },
  appliedJobs: new Set<string>(),
  savedJobs: new Set<string>()
};

export const JobStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ filteredJobs, filters, pagination }) => ({
    visibleJobs: () => filteredJobs().slice(0, pagination().page * pagination().perPage),
    hasMoreJobs: () => filteredJobs().length > pagination().page * pagination().perPage,
    filterCounts: () => ({
      title: filters().title ? 1 : 0,
      location: filters().location ? 1 : 0
    })
  })),
  withMethods((store, http = inject(HttpClient)) => ({
    loadJobs: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() => http.get<any>('https://api-next.jobsglobal.com:54902/api/v1/jobs/all?pagination_type=paginate&per_page=11')),
        tapResponse({
          next: (response: any) => {
            const jobs: Job[] = response.data?.map((item: any) => ({
              id: item.id?.toString() || Math.random().toString(),
              title: item.title || 'No Title',
              company: item.company?.name || 'Unknown Company',
              location: item.location || 'Remote',
              datePosted: item.created_at || new Date().toISOString(),
              description: item.description || 'No description available',
              fullDescription: item.full_description || item.description,
              requirements: item.requirements || [],
              salary: item.salary,
              type: item.type
            })) || [];
            
            patchState(store, { 
              jobs, 
              filteredJobs: jobs,
              loading: false,
              pagination: { ...store.pagination(), hasMore: jobs.length > store.pagination().perPage }
            });
          },
          error: (error: any) => {
            console.error('Error loading jobs:', error);
            const mockJobs: Job[] = [
              {
                id: '1',
                title: 'Senior Frontend Developer',
                company: 'TechCorp',
                location: 'New York, NY',
                datePosted: '2024-01-15',
                description: 'We are looking for an experienced frontend developer to join our team.',
                fullDescription: 'As a Senior Frontend Developer, you will be responsible for building modern web applications using Angular and TypeScript.',
                requirements: ['Angular', 'TypeScript', 'RxJS', '5+ years experience'],
                salary: '$120,000 - $150,000',
                type: 'Full-time'
              },
              {
                id: '2',
                title: 'Full Stack Engineer',
                company: 'StartupXYZ',
                location: 'San Francisco, CA',
                datePosted: '2024-01-14',
                description: 'Join our dynamic team as a Full Stack Engineer.',
                fullDescription: 'We need someone who can work on both frontend and backend technologies.',
                requirements: ['JavaScript', 'Node.js', 'React/Angular', '3+ years experience'],
                salary: '$100,000 - $130,000',
                type: 'Full-time'
              },
              {
                id: '3',
                title: 'UX/UI Designer',
                company: 'DesignHub',
                location: 'Remote',
                datePosted: '2024-01-13',
                description: 'Creative UX/UI designer needed for product team.',
                fullDescription: 'Design beautiful and functional user interfaces for our products.',
                requirements: ['Figma', 'Sketch', 'User Research', '4+ years experience'],
                salary: '$90,000 - $110,000',
                type: 'Contract'
              }
            ];
            
            patchState(store, { 
              jobs: mockJobs, 
              filteredJobs: mockJobs,
              loading: false,
              error: 'Using mock data due to API issues'
            });
          }
        })
      )
    ),
    
    applyFilters: rxMethod<{ title: string; location: string }>(
      pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap((filters) => {
          patchState(store, { filters });
          
          const { jobs } = store;
          const filtered = jobs().filter(job => {
            const titleMatch = !filters.title || 
              job.title.toLowerCase().includes(filters.title.toLowerCase());
            const locationMatch = !filters.location || 
              job.location.toLowerCase().includes(filters.location.toLowerCase());
            return titleMatch && locationMatch;
          });
          
          patchState(store, { 
            filteredJobs: filtered,
            pagination: { ...store.pagination(), page: 1 }
          });
        })
      )
    ),
    
    loadMore: () => {
      const currentPage = store.pagination().page;
      patchState(store, { 
        pagination: { ...store.pagination(), page: currentPage + 1 }
      });
    },
    
    applyToJob: (jobId: string) => {
      const appliedJobs = new Set(store.appliedJobs());
      appliedJobs.add(jobId);
      patchState(store, { appliedJobs });
    },
    
    saveJob: (jobId: string) => {
      const savedJobs = new Set(store.savedJobs());
      if (savedJobs.has(jobId)) {
        savedJobs.delete(jobId);
      } else {
        savedJobs.add(jobId);
      }
      patchState(store, { savedJobs });
    },
    
    clearFilters: () => {
      patchState(store, { 
        filters: { title: '', location: '' },
        filteredJobs: store.jobs(),
        pagination: { ...store.pagination(), page: 1 }
      });
    }
  }))
);