import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JobStore } from '../../stores/job.store';
import { AuthStore } from '../../stores/auth.store';
import { JobDetailsModalComponent } from '../job-details-modal/job-details-modal.component';
import { ApplicationFormModalComponent } from '../application-form-modal/application-form-modal.component';

@Component({
  selector: 'app-job-listings',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    JobDetailsModalComponent,
    ApplicationFormModalComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center">
              <h1 class="text-2xl font-bold text-gray-900">JobFinder</h1>
              <nav class="ml-8 flex space-x-4">
                <a class="text-primary-600 font-medium">Jobs</a>
              </nav>
            </div>
            
            <div class="flex items-center space-x-4">
              <span class="text-gray-700">Welcome, {{ authStore.user()?.name }}</span>
              <button
                (click)="logout()"
                class="btn-secondary text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Filters -->
        <div class="card p-6 mb-8">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <!-- Job Title Filter -->
            <div>
              <label for="titleFilter" class="block text-sm font-medium text-gray-700 mb-1">
                Job Title
              </label>
              <input
                id="titleFilter"
                type="text"
                [(ngModel)]="titleFilter"
                (ngModelChange)="onFilterChange()"
                placeholder="Filter by job title..."
                class="input-field"
              />
            </div>

            <!-- Location Filter -->
            <div>
              <label for="locationFilter" class="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                id="locationFilter"
                type="text"
                [(ngModel)]="locationFilter"
                (ngModelChange)="onFilterChange()"
                placeholder="Filter by location..."
                class="input-field"
              />
            </div>
          </div>

          <!-- Filter Summary -->
          @if (jobStore.filterCounts().title > 0 || jobStore.filterCounts().location > 0) {
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <span class="text-sm text-gray-600">
                  Active filters: {{ jobStore.filterCounts().title + jobStore.filterCounts().location }}
                </span>
              </div>
              <button
                (click)="clearFilters()"
                class="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Clear all
              </button>
            </div>
          }
        </div>

        <!-- Loading State -->
        @if (jobStore.loading()) {
          <div class="flex justify-center items-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        }

        <!-- Error State -->
        @if (jobStore.error() && !jobStore.loading()) {
          <div class="card p-6 mb-6 bg-yellow-50 border border-yellow-200">
            <div class="flex items-center">
              <svg class="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
              </svg>
              <p class="text-yellow-700">{{ jobStore.error() }}</p>
            </div>
          </div>
        }

        <!-- Job Grid -->
        @if (!jobStore.loading()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            @for (job of jobStore.visibleJobs(); track job.id) {
              <div 
                class="card p-6 cursor-pointer hover:shadow-lg transition-all duration-200"
                (click)="openJobDetails(job)"
              >
                <!-- Job Header -->
                <div class="flex justify-between items-start mb-4">
                  <div>
                    <h3 class="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                      {{ job.title }}
                    </h3>
                    <p class="text-gray-600 font-medium">{{ job.company }}</p>
                  </div>
                  <button
                    (click)="$event.stopPropagation(); jobStore.saveJob(job.id)"
                    class="text-gray-400 hover:text-primary-600 transition-colors"
                    [class.text-primary-600]="jobStore.savedJobs().has(job.id)"
                  >
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path [attr.fill]="jobStore.savedJobs().has(job.id) ? 'currentColor' : 'none'" 
                            [attr.stroke]="!jobStore.savedJobs().has(job.id) ? 'currentColor' : 'none'"
                            stroke-width="1.5" 
                            d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/>
                    </svg>
                  </button>
                </div>

                <!-- Job Details -->
                <div class="space-y-2 mb-4">
                  <div class="flex items-center text-sm text-gray-600">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    {{ job.location }}
                  </div>
                  <div class="flex items-center text-sm text-gray-600">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                    {{ job.datePosted | date }}
                  </div>
                  @if (job.salary) {
                    <div class="flex items-center text-sm text-green-600 font-medium">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                      </svg>
                      {{ job.salary }}
                    </div>
                  }
                </div>

                <!-- Description -->
                <p class="text-gray-600 text-sm line-clamp-3 mb-4">
                  {{ job.description }}
                </p>

                <!-- Apply Button -->
                <button
                  (click)="$event.stopPropagation(); openApplicationForm(job)"
                  class="w-full btn-primary"
                  [disabled]="jobStore.appliedJobs().has(job.id)"
                  [class]="jobStore.appliedJobs().has(job.id) ? 'bg-green-600 hover:bg-green-600 cursor-not-allowed' : ''"
                >
                  {{ jobStore.appliedJobs().has(job.id) ? 'Applied' : 'Apply Now' }}
                </button>
              </div>
            }
          </div>

          <!-- Empty State -->
          @if (jobStore.visibleJobs().length === 0) {
            <div class="text-center py-12">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <h3 class="mt-2 text-lg font-medium text-gray-900">No jobs found</h3>
              <p class="mt-1 text-gray-500">Try adjusting your search filters</p>
            </div>
          }

          <!-- Load More -->
          @if (jobStore.hasMoreJobs()) {
            <div class="text-center">
              <button
                (click)="jobStore.loadMore()"
                class="btn-secondary"
              >
                Load More Jobs
              </button>
            </div>
          }
        }
      </main>
    </div>

    <!-- Job Details Modal -->
    @if (selectedJob()) {
      <app-job-details-modal
        [job]="selectedJob()!"
        [isApplied]="jobStore.appliedJobs().has(selectedJob()!.id)"
        [isSaved]="jobStore.savedJobs().has(selectedJob()!.id)"
        (close)="closeModals()"
        (apply)="openApplicationForm(selectedJob()!)"
        (save)="jobStore.saveJob(selectedJob()!.id)"
      />
    }

    <!-- Application Form Modal -->
    @if (jobToApply()) {
      <app-application-form-modal
        [job]="jobToApply()!"
        (close)="closeApplicationForm()"
        (submit)="onApplicationSubmit($event)"
      />
    }
  `
})
export class JobListingsComponent implements OnInit {
  jobStore = inject(JobStore);
  authStore = inject(AuthStore);

  titleFilter = '';
  locationFilter = '';
  selectedJob = signal<any>(null);
  jobToApply = signal<any>(null);

  ngOnInit() {
    this.jobStore.loadJobs();
  }

  onFilterChange() {
    this.jobStore.applyFilters({
      title: this.titleFilter,
      location: this.locationFilter
    });
  }

  clearFilters() {
    this.titleFilter = '';
    this.locationFilter = '';
    this.jobStore.clearFilters();
  }

  openJobDetails(job: any) {
    this.selectedJob.set(job);
  }

  openApplicationForm(job: any) {
    this.jobToApply.set(job);
  }

  closeModals() {
    this.selectedJob.set(null);
    this.jobToApply.set(null);
  }

  closeApplicationForm() {
    this.jobToApply.set(null);
  }

  onApplicationSubmit(jobId: string) {
    this.jobStore.applyToJob(jobId);
    this.closeApplicationForm();
  }

  logout() {
    this.authStore.logout();
    window.location.reload();
  }
}