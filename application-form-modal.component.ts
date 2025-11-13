import { Component, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-application-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <!-- Header -->
        <div class="flex justify-between items-start p-6 border-b border-gray-200">
          <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-2">Apply for {{ job().title }}</h2>
            <p class="text-gray-600">{{ job().company }} • {{ job().location }}</p>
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

        <!-- Form -->
        <form [formGroup]="applicationForm" (ngSubmit)="onSubmit()" class="p-6 space-y-6">
          <!-- Personal Information -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                id="name"
                type="text"
                formControlName="name"
                class="input-field"
                [class.border-red-500]="applicationForm.get('name')?.invalid && applicationForm.get('name')?.touched"
              />
              @if (applicationForm.get('name')?.invalid && applicationForm.get('name')?.touched) {
                <p class="text-red-500 text-sm mt-1">Name is required</p>
              }
            </div>

            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="input-field"
                [class.border-red-500]="applicationForm.get('email')?.invalid && applicationForm.get('email')?.touched"
              />
              @if (applicationForm.get('email')?.invalid && applicationForm.get('email')?.touched) {
                <p class="text-red-500 text-sm mt-1">Valid email is required</p>
              }
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                id="phone"
                type="tel"
                formControlName="phone"
                class="input-field"
                [class.border-red-500]="applicationForm.get('phone')?.invalid && applicationForm.get('phone')?.touched"
              />
              @if (applicationForm.get('phone')?.invalid && applicationForm.get('phone')?.touched) {
                <p class="text-red-500 text-sm mt-1">Phone number is required</p>
              }
            </div>

            <div>
              <label for="country" class="block text-sm font-medium text-gray-700 mb-1">
                Country *
              </label>
              <select
                id="country"
                formControlName="country"
                class="input-field"
                [class.border-red-500]="applicationForm.get('country')?.invalid && applicationForm.get('country')?.touched"
              >
                <option value="">Select Country</option>
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="UK">United Kingdom</option>
                <option value="AU">Australia</option>
                <option value="DE">Germany</option>
              </select>
              @if (applicationForm.get('country')?.invalid && applicationForm.get('country')?.touched) {
                <p class="text-red-500 text-sm mt-1">Country is required</p>
              }
            </div>
          </div>

          <!-- Professional Information -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="education" class="block text-sm font-medium text-gray-700 mb-1">
                Education *
              </label>
              <select
                id="education"
                formControlName="education"
                class="input-field"
                [class.border-red-500]="applicationForm.get('education')?.invalid && applicationForm.get('education')?.touched"
              >
                <option value="">Select Education</option>
                <option value="high_school">High School</option>
                <option value="associate">Associate Degree</option>
                <option value="bachelor">Bachelor's Degree</option>
                <option value="master">Master's Degree</option>
                <option value="phd">PhD</option>
              </select>
              @if (applicationForm.get('education')?.invalid && applicationForm.get('education')?.touched) {
                <p class="text-red-500 text-sm mt-1">Education is required</p>
              }
            </div>

            <div>
              <label for="currentPosition" class="block text-sm font-medium text-gray-700 mb-1">
                Current Position *
              </label>
              <input
                id="currentPosition"
                type="text"
                formControlName="currentPosition"
                class="input-field"
                [class.border-red-500]="applicationForm.get('currentPosition')?.invalid && applicationForm.get('currentPosition')?.touched"
              />
              @if (applicationForm.get('currentPosition')?.invalid && applicationForm.get('currentPosition')?.touched) {
                <p class="text-red-500 text-sm mt-1">Current position is required</p>
              }
            </div>
          </div>

          <div>
            <label for="currentCompany" class="block text-sm font-medium text-gray-700 mb-1">
              Current Company *
            </label>
            <input
              id="currentCompany"
              type="text"
              formControlName="currentCompany"
              class="input-field"
              [class.border-red-500]="applicationForm.get('currentCompany')?.invalid && applicationForm.get('currentCompany')?.touched"
            />
            @if (applicationForm.get('currentCompany')?.invalid && applicationForm.get('currentCompany')?.touched) {
              <p class="text-red-500 text-sm mt-1">Current company is required</p>
            }
          </div>

          <!-- File Upload -->
          <div>
            <label for="cv" class="block text-sm font-medium text-gray-700 mb-1">
              CV Upload (Max 3MB) *
            </label>
            <input
              id="cv"
              type="file"
              (change)="onFileSelected($event)"
              accept=".pdf,.doc,.docx"
              class="input-field"
            />
            @if (fileError()) {
              <p class="text-red-500 text-sm mt-1">{{ fileError() }}</p>
            }
            @if (applicationForm.get('cv')?.value) {
              <p class="text-green-600 text-sm mt-1">File selected: {{ applicationForm.get('cv')?.value.name }}</p>
            }
          </div>

          <!-- Cover Letter -->
          <div>
            <label for="coverLetter" class="block text-sm font-medium text-gray-700 mb-1">
              Cover Letter *
            </label>
            <textarea
              id="coverLetter"
              formControlName="coverLetter"
              rows="4"
              class="input-field"
              placeholder="Tell us why you're interested in this position..."
              [class.border-red-500]="applicationForm.get('coverLetter')?.invalid && applicationForm.get('coverLetter')?.touched"
            ></textarea>
            @if (applicationForm.get('coverLetter')?.invalid && applicationForm.get('coverLetter')?.touched) {
              <p class="text-red-500 text-sm mt-1">Cover letter is required</p>
            }
          </div>

          <!-- Error Message -->
          @if (errorMessage()) {
            <div class="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p class="text-red-700 text-sm">{{ errorMessage() }}</p>
            </div>
          }

          <!-- Success Message -->
          @if (successMessage()) {
            <div class="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p class="text-green-700 text-sm">{{ successMessage() }}</p>
            </div>
          }

          <!-- Submit Button -->
          <div class="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              (click)="close.emit()"
              class="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn-primary"
              [disabled]="isSubmitting() || successMessage()"
            >
              @if (isSubmitting()) {
                <span class="flex items-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </span>
              } @else if (successMessage()) {
                Application Submitted!
              } @else {
                Submit Application
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class ApplicationFormModalComponent {
  job = input.required<any>();
  close = output<void>();
  submit = output<string>();

  private fb = new FormBuilder();

  isSubmitting = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  fileError = signal('');

  applicationForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    country: ['', Validators.required],
    education: ['', Validators.required],
    currentPosition: ['', Validators.required],
    currentCompany: ['', Validators.required],
    cv: [null as File | null, Validators.required],
    coverLetter: ['', Validators.required]
  });

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      
      if (file.size > 3 * 1024 * 1024) {
        this.fileError.set('File size must be less than 3MB');
        this.applicationForm.patchValue({ cv: null });
        return;
      }

     
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        this.fileError.set('Please upload a PDF or Word document');
        this.applicationForm.patchValue({ cv: null });
        return;
      }

      this.fileError.set('');
      this.applicationForm.patchValue({ cv: file });
    }
  }

  async onSubmit() {
    if (this.applicationForm.valid) {
      this.isSubmitting.set(true);
      this.errorMessage.set('');
      
      // Simulate API call
      try {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        
        if (Math.random() > 0.2) { 
          this.successMessage.set('Application submitted successfully!');
          setTimeout(() => {
            this.submit.emit(this.job().id);
          }, 1500);
        } else {
          throw new Error('Submission failed. Please try again.');
        }
      } catch (error) {
        this.errorMessage.set('Failed to submit application. Please try again.');
      } finally {
        this.isSubmitting.set(false);
      }
    } else {
      
      Object.keys(this.applicationForm.controls).forEach(key => {
        const control = this.applicationForm.get(key);
        control?.markAsTouched();
      });
    }
  }
}