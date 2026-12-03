'use client';

import {useState} from 'react';
import Image from 'next/image';
import {Footer} from '@/components/layout/footer';
import {useCreateTeamMutation} from '@/lib/api/services/teams.hooks';
import {useToast} from '@/hooks/use-toast';
import {useRouter} from 'next/navigation';
import {Loader2, Upload, CheckCircle2} from 'lucide-react';
import {TEAM_DEPARTMENTS} from '@/components/team/team-utils';
import {
  extractApiErrorMessage,
  normalizeLinkedInInput,
  prepareTeamImage,
} from '@/components/team/team-image-utils';

const TeamForm = () => {
  const createTeam = useCreateTeamMutation();
  const loading = createTeam.isPending;
  const {toast} = useToast();
  const router = useRouter();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageProcessing, setImageProcessing] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    linkedin_url: '',
    department: '',
    position: '',
    description: '',
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageProcessing(true);
    try {
      const prepared = await prepareTeamImage(file);
      setImageFile(prepared.file);
      setImagePreview(prepared.previewUrl);
    } catch (err) {
      e.target.value = '';
      setImageFile(null);
      setImagePreview('');
      toast({
        title: 'Could not use image',
        description:
          err instanceof Error
            ? err.message
            : 'Please upload a valid JPG, PNG, or WebP photo.',
        variant: 'destructive',
      });
    } finally {
      setImageProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const submitData = new FormData();
    submitData.append('first_name', formData.first_name.trim());
    submitData.append('last_name', formData.last_name.trim());
    submitData.append('department', formData.department);
    submitData.append('position', formData.position.trim());
    submitData.append('phone', formData.phone.trim() || 'N/A');
    const normalizedLinkedIn = normalizeLinkedInInput(formData.linkedin_url);
    if (normalizedLinkedIn) {
      submitData.append('linkedin_url', normalizedLinkedIn);
    }
    submitData.append(
      'description',
      formData.description.trim() || `${formData.position.trim()} at LocalBuka`
    );

    if (imageFile) {
      submitData.append('image', imageFile);
    }

    createTeam.mutate(submitData, {
      onSuccess: (res) => {
        setSubmitted(true);
        toast({
          title: 'Profile submitted',
          description:
            res.message ??
            'Your team profile has been submitted for quick admin approval.',
          variant: 'success',
        });
        setFormData({
          first_name: '',
          last_name: '',
          phone: '',
          linkedin_url: '',
          department: '',
          position: '',
          description: '',
        });
        setImageFile(null);
        setImagePreview('');
        setTimeout(() => {
          router.replace('/team');
        }, 2500);
      },
      onError: (error) => {
        toast({
          title: 'Submission failed',
          description: extractApiErrorMessage(
            error,
            'We could not submit your profile. Please try again.'
          ),
          variant: 'destructive',
        });
      },
    });
  };

  return (
    <>
      <div className='min-h-screen bg-linear-to-br from-primary/10 via-white to-primary/5 dark:from-black dark:via-gray-950 dark:to-black py-12 px-4 sm:px-6 lg:px-8'>
        <div className='max-w-2xl mx-auto'>
          {/* Header */}
          <div className='text-center mb-8'>
            <div className='flex justify-center mb-4'>
              <Image
                src='/images/localBuka_logo.png'
                alt='LocalBuka'
                width={64}
                height={64}
                className='w-16 h-16 object-contain rounded-full'
              />
            </div>
            <h1 className='text-3xl sm:text-4xl font-bold text-foreground mb-2'>
              Join the LocalBuka Team Page
            </h1>
            <p className='text-sm sm:text-base text-muted-foreground'>
              Takes less than a minute — upload any clear headshot and your role.
            </p>
          </div>

          {/* Form Card */}
          <div className='bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8'>
            {submitted ? (
              <div className='py-10 text-center space-y-3'>
                <CheckCircle2 className='w-12 h-12 text-green-600 mx-auto' />
                <h2 className='text-xl font-bold text-foreground'>
                  Profile Submitted!
                </h2>
                <p className='text-sm text-muted-foreground max-w-md mx-auto'>
                  Thanks for submitting your profile. An admin will approve it in
                  one click so it appears on the Meet the Team page.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className='space-y-5'>
                {/* Photo Upload — accepts any standard image size */}
                <div>
                  <label
                    htmlFor='image'
                    className='block text-sm font-medium text-foreground mb-2'>
                    Profile Photo <span className='text-red-500'>*</span>
                  </label>
                  <div className='flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/40'>
                    <div className='w-20 h-24 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 shrink-0 flex items-center justify-center'>
                      {imagePreview ? (
                        <Image
                          src={imagePreview}
                          alt='Preview'
                          width={80}
                          height={96}
                          className='w-full h-full object-cover object-top'
                        />
                      ) : (
                        <Upload className='w-6 h-6 text-muted-foreground' />
                      )}
                    </div>
                    <div className='flex-1 w-full'>
                      <input
                        type='file'
                        id='image'
                        name='image'
                        accept='image/jpeg,image/png,image/webp'
                        required
                        onChange={handleImageChange}
                        className='w-full text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90'
                      />
                      <p className='mt-2 text-xs text-muted-foreground'>
                        Portrait or square JPG, PNG, or WebP (min 300×300px, max
                        10MB) — auto-optimized on upload.
                      </p>
                      {imageProcessing && (
                        <p className='mt-1 text-xs text-primary font-medium'>
                          Optimizing photo...
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Name Fields */}
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <label
                      htmlFor='first_name'
                      className='block text-sm font-medium text-foreground mb-1.5'>
                      First Name <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='text'
                      id='first_name'
                      name='first_name'
                      required
                      value={formData.first_name}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all'
                      placeholder='Ada'
                    />
                  </div>

                  <div>
                    <label
                      htmlFor='last_name'
                      className='block text-sm font-medium text-foreground mb-1.5'>
                      Last Name <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='text'
                      id='last_name'
                      name='last_name'
                      required
                      value={formData.last_name}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all'
                      placeholder='Okafor'
                    />
                  </div>
                </div>

                {/* Role Fields */}
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <label
                      htmlFor='department'
                      className='block text-sm font-medium text-foreground mb-1.5'>
                      Department <span className='text-red-500'>*</span>
                    </label>
                    <select
                      id='department'
                      name='department'
                      required
                      value={formData.department}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all'>
                      <option value=''>Select Department</option>
                      {TEAM_DEPARTMENTS.map((dept) => (
                        <option key={dept.key} value={dept.key}>
                          {dept.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor='position'
                      className='block text-sm font-medium text-foreground mb-1.5'>
                      Role / Position <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='text'
                      id='position'
                      name='position'
                      required
                      value={formData.position}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all'
                      placeholder='Software Engineer'
                    />
                  </div>
                </div>

                {/* Optional Fields */}
                <div className='pt-3 border-t border-gray-100 dark:border-gray-800 space-y-4'>
                  <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                    Optional Details
                  </p>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    <div>
                      <label
                        htmlFor='linkedin_url'
                        className='block text-sm font-medium text-foreground mb-1.5'>
                        LinkedIn URL
                      </label>
                      <input
                        type='text'
                        id='linkedin_url'
                        name='linkedin_url'
                        value={formData.linkedin_url}
                        onChange={handleChange}
                        className='w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all'
                        placeholder='linkedin.com/in/username'
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='phone'
                        className='block text-sm font-medium text-foreground mb-1.5'>
                        Phone Number
                      </label>
                      <input
                        type='tel'
                        id='phone'
                        name='phone'
                        value={formData.phone}
                        onChange={handleChange}
                        className='w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all'
                        placeholder='+234 800 000 0000'
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor='description'
                      className='block text-sm font-medium text-foreground mb-1.5'>
                      Short Bio
                    </label>
                    <textarea
                      id='description'
                      name='description'
                      value={formData.description}
                      onChange={handleChange}
                      rows={3}
                      className='w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none'
                      placeholder='A quick line about what you do at LocalBuka (optional)...'
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className='pt-2'>
                  <button
                    type='submit'
                    disabled={loading || imageProcessing}
                    className='w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3.5 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex items-center justify-center gap-2'>
                    {loading ? (
                      <>
                        <Loader2 className='w-5 h-5 animate-spin' />
                        Submitting...
                      </>
                    ) : (
                      'Submit Profile'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Footer Note */}
          <div className='text-center mt-6'>
            <p className='text-sm text-muted-foreground'>
              Need help? Contact us at{' '}
              <a
                href='mailto:support@localbuka.com'
                className='text-primary hover:underline'>
                support@localbuka.com
              </a>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default TeamForm;
