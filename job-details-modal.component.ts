import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-job-details-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <!-- Header -->
        <div class="flex justify-between items-start p-6 border-b border-gray-200">
          <div class="flex-1">
            <h2 class="text-2xl font-bold text-gray-900 mb-2">{{ job().title }}</h2>
            <div class="flex items-center space-x-4 text-gray-600">
              <span class="font-medium">{{ job().company }}</span>
              <span>•</span>
              <span>{{ job().location }}</span>
              <span>•</span>
              <span>{{ job().datePosted | date }}</span>
            </div>
          </div>
          <button
            (click)="close.emit()"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <!-- Content -->
        <div class="p-6 space-y-6">
          <!-- Salary and Type -->
          @if (job().salary || job().type) {
            <div class="flex items-center space-x-4">
              @if (job().salary) {
                <div class="flex items-center text-green-600 font-medium">
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                  </svg>
                  {{ job().salary }}
                </div>
              }
              @if (job().type) {
                <span class="px-3 py-1 bg-primary-100 text-primary-800 text-sm font-medium rounded-full">
                  {{ job().type }}
                </span>
              }
            </div>
          }

          <!-- Description -->
          <div>
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
            <p class="text-gray-700 leading-relaxed">{{ job().fullDescription || job().description }}</p>
          </div>

          <!-- Requirements -->
          @if (job().requirements && job().requirements.length > 0) {
            <div>
              <h3 class="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
              <ul class="list-disc list-inside space-y-2 text-gray-700">
                @for (req of job().requirements; track $index) {
                  <li>{{ req }}</li>
                }
              </ul>
            </div>
          }
        </div>

        <!-- Footer -->
        <div class="flex justify-between items-center p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <button
            (click)="save.emit()"
            class="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors"
            [class.text-primary-600]="isSaved()"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path [attr.fill]="isSaved() ? 'currentColor' : 'none'" 
                    [attr.stroke]="!isSaved() ? 'currentColor' : 'none'"
                    stroke-width="1.5" 
                    d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/>
            </svg>
            <span>{{ isSaved() ? 'Saved' : 'Save Job' }}</span>
          </button>
          
          <button
            (click)="apply.emit()"
            class="btn-primary"
            [disabled]="isApplied()"
            [class]="isApplied() ? 'bg-green-600 hover:bg-green-600 cursor-not-allowed' : ''"
          >
            {{ isApplied() ? 'Applied' : 'Apply Now' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class JobDetailsModalComponent {
  job = input.required<any>();
  isApplied = input.required<boolean>();
  isSaved = input.required<boolean>();
  close = output<void>();
  apply = output<void>();
  save = output<void>();
}