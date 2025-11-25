<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="propertyStore.loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading property details...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="propertyStore.error" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <div>
            <h3 class="text-red-800 font-medium">Error Loading Property</h3>
            <p class="text-red-700 mt-1">{{ propertyStore.error }}</p>
          </div>
        </div>
        <button 
          @click="fetchPropertyDetail" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>

      <!-- Property Detail Content -->
      <div v-else-if="property" class="space-y-6">
        <!-- Property Header -->
        <div class="bg-white rounded-lg p-6 shadow-sm">
          <div class="flex justify-between items-start mb-4">
            <div>
              <h1 class="text-3xl font-bold text-blue-600 mb-2">
                Property Details {{ property.propertyId }}
              </h1>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                <span class="w-2 h-2 rounded-full bg-green-400 mr-1.5"></span>
                Active
              </span>
            </div>
            
            <!-- Action Buttons -->
            <div class="flex space-x-3">
              <RouterLink :to="`/property/updateroom/${property.propertyId}`">
                <button class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Add Room
                </button>
                </RouterLink>
              
              <RouterLink :to="`/property/update/${property.propertyId}`">
                <button class="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors">
                  Update Property
                </button>
              </RouterLink>
              
              <DeletePropertyButton
                :property-id="property.propertyId"
                :property-name="property.propertyName"
                button-text="Delete Property"
                modal-title="Delete Property Confirmation"
                modal-message="This will permanently delete this property and all associated data."
                :loading="deleting"
                @delete="handleDeleteProperty"
              />
            </div>
          </div>

          <!-- Property Info -->
          <div class="mb-6">
            <h2 class="text-2xl font-bold text-gray-900 mb-4">{{ property.propertyName }}</h2>
            <p class="text-gray-700 mb-4">{{ property.description }}</p>
          </div>

          <!-- Property Details Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <!-- Income -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Income</div>
              <div class="text-lg font-bold text-green-600">
                {{ propertyStore.formatCurrency(property.income || 0) }}
              </div>
            </div>

            <!-- Type -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Type</div>
              <div class="text-lg font-semibold text-gray-900">
                {{ propertyStore.getTypeDisplayName(property.type) }}
              </div>
            </div>

            <!-- Total Room -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Total Room</div>
              <div class="text-lg font-bold text-gray-900">{{ property.totalRoom }}</div>
            </div>

            <!-- Province -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Province</div>
              <div class="text-lg font-semibold text-gray-900">{{ getProvinceName(property.province) }}</div>
            </div>

            <!-- Address -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Address</div>
              <div class="text-sm text-gray-900">{{ property.address }}</div>
            </div>

            <!-- Contact -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Contact ID</div>
              <div class="text-sm text-gray-900">{{ property.ownerId }}</div>
            </div>

            <!-- Owner Name -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Owner Name</div>
              <div class="text-sm text-gray-900">{{ property.ownerName }}</div>
            </div>

            <!-- Created Date -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Created Date</div>
              <div class="text-sm text-gray-900">{{ propertyStore.formatDate(property.createdAt) }}</div>
            </div>

            <!-- Updated Date -->
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm font-medium text-gray-500 mb-1">Updated Date</div>
              <div class="text-sm text-gray-900">{{ propertyStore.formatDate(property.updatedAt) }}</div>
            </div>
          </div>

          <!-- Date Filter Section -->
          <div class="border-t pt-6">
            <div class="flex flex-col sm:flex-row gap-4 items-end">
              <div>
                <label for="checkIn" class="block text-sm font-medium text-gray-700 mb-1">Check In</label>
                <input
                  id="checkIn"
                  v-model="dateFilters.checkIn"
                  type="date"
                  :min="today"
                  class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  @change="validateDates"
                >
                <!-- ✅ Add validation message -->
                <p v-if="dateValidationError" class="text-red-500 text-xs mt-1">{{ dateValidationError }}</p>
              </div>
              <div>
                <label for="checkOut" class="block text-sm font-medium text-gray-700 mb-1">Check Out</label>
                <input
                  id="checkOut"
                  v-model="dateFilters.checkOut"
                  type="date"
                  :min="dateFilters.checkIn || today"
                  class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  @change="validateDates"
                >
              </div>
              <button 
                @click="applyDateFilter"
                :disabled="!isDateFilterValid || propertyStore.loading"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ propertyStore.loading ? 'Loading...' : 'Apply Filter' }}
              </button>
              <button 
                @click="clearDateFilter"
                class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Clear Filter
              </button>
            </div>
          </div>
        </div>

        <!-- Room Types Section -->
        <div class="bg-white rounded-lg p-6 shadow-sm">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">Room Types</h2>

          <div v-if="property.roomTypes && property.roomTypes.length > 0" class="space-y-6">
            <div v-for="roomType in property.roomTypes" :key="roomType.roomTypeId" 
                 class="border border-gray-200 rounded-lg overflow-hidden">
              
              <!-- Room Type Header -->
              <div class="bg-blue-50 px-6 py-4">
                <div class="flex justify-between items-center">
                  <div>
                    <h3 class="text-xl font-bold text-gray-900">{{ roomType.name }}</h3>
                    <p class="text-sm text-gray-600">{{ roomType.description }}</p>
                    <div class="text-lg font-bold text-green-600 mt-2">
                      {{ propertyStore.formatCurrency(roomType.price) }}
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="text-sm text-gray-600">Available Rooms</div>
                    <div class="text-2xl font-bold text-blue-600">
                      {{ getAvailableRooms(roomType.rooms) }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Rooms List -->
              <div class="p-6">
                <div v-if="roomType.rooms && roomType.rooms.length > 0" class="overflow-x-auto">
                  <table class="min-w-full">
                    <thead class="bg-gray-50">
                      <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                      <tr v-for="room in roomType.rooms" :key="room.roomId" class="hover:bg-gray-50">
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {{ room.name }}
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap">
                          <span 
                            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                            :class="getRoomStatusClass(room.status)"
                          >
                            {{ getRoomStatusText(room.status) }}
                          </span>
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button 
                            v-if="room.status === 1"
                            @click="bookRoom(room.roomId)"
                            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Book
                          </button>
                          <!-- ✅ Update maintenance button to use modal -->
                          <button 
                            @click="openMaintenanceModal(room.roomId)"
                            :disabled="roomStore.loading"
                            class="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors disabled:opacity-50"
                          >
                            {{ roomStore.loading && selectedRoomId === room.roomId ? 'Loading...' : 'Maintenance' }}
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- No Rooms in this Room Type -->
                <div v-else class="text-center py-8">
                  <p class="text-gray-500">No rooms available for this room type.</p>
                </div>
              </div>
            </div>
          </div>

          <!-- No Room Types -->
          <div v-else class="text-center py-12">
            <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
            </svg>
            <h3 class="text-lg font-medium text-gray-900 mb-2">No Room Types</h3>
            <p class="text-gray-600 mb-4">This property doesn't have any room types yet.</p>
            <RouterLink :to="`/property/updateroom/${property.propertyId}`">
              <button class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Add First Room Type
              </button>
            </RouterLink>
          </div>
        </div>

        <!-- ✅ ADD THIS: Property Reviews Section -->
        <div class="bg-white rounded-lg p-6 shadow-sm">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-gray-900">Property Reviews</h2>
            <RouterLink 
              v-if="authStore.isAuthenticated && hasRole(['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'])"
              to="/reviews/property" 
              class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              :class="{ 'text-blue-600': route.path.startsWith('/reviews') }"
            >
              <i class="fas fa-star mr-2"></i>Reviews
            </RouterLink>
          </div>
          <p class="text-gray-600">
            <i class="fas fa-info-circle"></i>
            Click the button above to view all reviews for this property
          </p>
        </div>

        <!-- Back Button -->
        <div class="flex justify-start">
          <button 
            @click="goBack" 
            class="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Back
          </button>
        </div>

        <!-- Add Room Types and Edit Property Buttons -->
        <div class="flex gap-4 mt-6">
          <RouterLink :to="`/property/${property.propertyId}/add-room-types`">
            <button class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              + Add Room
            </button>
            </RouterLink>
            
            <RouterLink :to="`/property/update/${property.propertyId}`">
              <button class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Update Property
              </button>
          </RouterLink>
        </div>
      </div>
      <!-- ✅ Room Maintenance Modal -->
      <RoomMaintenanceModal
        :is-open="showMaintenanceModal"
        :room-id="selectedRoomId"
        title="Add Room Maintenance"
        @close="closeMaintenanceModal"
        @submit="handleMaintenanceSubmit"
      />
    </main>
  </div>
</template>

  <script setup lang="ts">
  import { ref, onMounted, computed } from 'vue'
  import { useRouter, useRoute, RouterLink } from 'vue-router'
  import { toast } from 'vue-sonner'
  import { useAuthStore } from '@/components/stores/auth.store' // ✅ ADD THIS
  import { usePropertyStore } from '@/components/stores/property/property.store'
  import { useProvinceStore } from '@/components/stores/province/province.store'
  import { useRoomStore } from '@/components/stores/room/room.store'
  import type { PropertyDetailResponse, RoomForProperty } from '@/components/interfaces/property.interface'
  import type { CreateRoomMaintenanceRequest } from '@/components/stores/room/room.store'

  // Components
  import DeletePropertyButton from '@/components/property/DeletePropertyButton.vue'
  import RoomMaintenanceModal from '@/components/room/RoomMaintenanceModal.vue'

  // Props
  const props = defineProps<{
    id?: string
  }>()

  // Router
  const router = useRouter()
  const route = useRoute()

  // Stores
  const authStore = useAuthStore() // ✅ Initialize auth store
  const propertyStore = usePropertyStore()
  const provinceStore = useProvinceStore()
  const roomStore = useRoomStore()

  // ✅ Add helper functions from VNavbar
  const hasRole = (roles: string[]): boolean => {
    if (!authStore.user) return false
    return roles.includes(authStore.user.role)
  }

  // Reactive data
  const showDeleteModal = ref(false)
  const deleting = ref(false)
  const dateFilters = ref({
    checkIn: '',
    checkOut: ''
  })
  const dateValidationError = ref('')

  // ✅ Add modal state
  const showMaintenanceModal = ref(false)
  const selectedRoomId = ref('')

  // ✅ Add computed for today's date
  const today = computed(() => {
    const now = new Date()
    return now.toISOString().split('T')[0] // YYYY-MM-DD format
  })

  // ✅ Add computed for date validation
  const isDateFilterValid = computed(() => {
    if (!dateFilters.value.checkIn || !dateFilters.value.checkOut) {
      return false
    }
    
    const checkIn = new Date(dateFilters.value.checkIn)
    const checkOut = new Date(dateFilters.value.checkOut)
    
    return checkIn < checkOut
  })

  // Computed
  const property = computed<PropertyDetailResponse | null>(() => propertyStore.currentProperty)

  // Get property ID from route params
  const getPropertyId = (): string => {
    return props.id || route.params.id as string
  }

  // Fetch property details
  const fetchPropertyDetail = async () => {
    const propertyId = getPropertyId()
    console.log('🚀 Fetching property detail for ID:', propertyId)
    console.log('🗓️ Date filters:', {
      checkIn: dateFilters.value.checkIn || 'none',
      checkOut: dateFilters.value.checkOut || 'none'
    })
    
    // Only pass dates if both are provided and valid
    const checkInDate = (dateFilters.value.checkIn && isDateFilterValid.value) 
      ? dateFilters.value.checkIn 
      : undefined
    const checkOutDate = (dateFilters.value.checkOut && isDateFilterValid.value) 
      ? dateFilters.value.checkOut 
      : undefined
    
    try {
      await propertyStore.fetchPropertyById(propertyId, checkInDate, checkOutDate)
      
      // ✅ Additional context toast after successful property load
      const property = propertyStore.currentProperty
      if (property) {
        const roomTypeCount = property.roomTypes?.length || 0
        const totalRooms = property.totalRoom || 0
        
        if (roomTypeCount > 0) {
          toast.info('Property Structure Loaded 🏨', {
            description: `${roomTypeCount} room types with ${totalRooms} total rooms`,
            duration: 3000
          })
        } else {
          toast.warning('No Room Types Found ⚠️', {
            description: 'This property has no room types configured yet',
            action: {
              label: 'Add Room Types',
              onClick: () => router.push(`/property/updateroom/${propertyId}`)
            }
          })
        }
      }
      
    } catch (error) {
      console.error('❌ Error fetching property detail:', error)
      
      // ✅ Additional error context toast
      toast.error('Property Loading Failed', {
        description: 'Could not load property details and room information'
      })
    }
  }

  const handleDeleteProperty = async (propertyId: string) => {
    try {
      deleting.value = true
      console.log('🗑️ Deleting property from detail view:', propertyId)
      
      // ✅ Custom loading toast for deletion
      const loadingToast = toast.loading('Deleting Property...', {
        description: 'This may take a few moments to complete'
      })
      
      await propertyStore.deleteProperty(propertyId)
      
      // Dismiss loading toast
      toast.dismiss(loadingToast)
      
      console.log('✅ Property deleted successfully')
      
      // ✅ Redirect toast
      toast.success('Redirecting to Property List...', {
        description: 'Property has been deleted successfully'
      })
      
      // Redirect to property list
      router.push('/property')
      
    } catch (err) {
      console.error('❌ Error deleting property:', err)
      
      // ✅ Error toast for deletion failure
      toast.error('Failed to Delete Property', {
        description: 'Property deletion was unsuccessful. Please try again.'
      })
    } finally {
      deleting.value = false
    }
  }

  // Apply date filter
  const applyDateFilter = async () => {
    console.log('🗓️ Applying date filter:', dateFilters.value)
    
    // Validate dates first
    validateDates()
    if (dateValidationError.value) {
      console.error('❌ Date validation failed:', dateValidationError.value)
      
      // ✅ Validation error toast
      toast.error('Invalid Date Selection', {
        description: dateValidationError.value
      })
      return
    }
    
    if (!isDateFilterValid.value) {
      dateValidationError.value = 'Please select valid check-in and check-out dates'
      
      // ✅ Validation error toast
      toast.error('Invalid Date Range', {
        description: 'Please select valid check-in and check-out dates'
      })
      return
    }
    
    try {
      // ✅ Loading toast for date filter
      const loadingToast = toast.loading('Checking Room Availability...', {
        description: `Searching available rooms for ${dateFilters.value.checkIn} - ${dateFilters.value.checkOut}`
      })

      await fetchPropertyDetail()
      
      // Dismiss loading toast
      toast.dismiss(loadingToast)

      // ✅ Additional success toast for date filter applied
      const property = propertyStore.currentProperty
      if (property?.roomTypes) {
        const availableRooms = property.roomTypes.reduce((total, roomType) => {
          return total + (roomType.rooms?.filter(room => room.status === 1).length || 0)
        }, 0)

        const totalRooms = property.roomTypes.reduce((total, roomType) => {
          return total + (roomType.rooms?.length || 0)
        }, 0)

        toast.success('Room Availability Filter Applied! 📅', {
          description: `${availableRooms} of ${totalRooms} rooms available for selected dates`,
          action: {
            label: 'Clear Filter',
            onClick: () => clearDateFilter()
          }
        })
      }
      
    } catch (error) {
      console.error('❌ Error applying date filter:', error)
      
      // ✅ Error toast for date filter
      toast.error('Failed to Apply Date Filter', {
        description: 'Could not check room availability for selected dates'
      })
    }
  }

  // Clear date filter
  const clearDateFilter = async () => {
    console.log('🗓️ Clearing date filter')
    dateFilters.value.checkIn = ''
    dateFilters.value.checkOut = ''
    dateValidationError.value = ''
    
    try {
      // ✅ Info toast for clearing filter
      toast.info('Clearing Date Filter...', {
        description: 'Showing all rooms without date restrictions'
      })

      await fetchPropertyDetail()

      // ✅ Success toast for cleared filter
      toast.success('Date Filter Cleared! 🗓️', {
        description: 'Now showing all rooms regardless of availability dates'
      })
      
    } catch (error) {
      console.error('❌ Error clearing date filter:', error)
      
      // ✅ Error toast for clear filter
      toast.error('Failed to Clear Filter', {
        description: 'Could not reset room availability view'
      })
    }
  }

  // Navigation functions
  const goBack = () => {
    router.push('/property')
  }

  // Delete functions
  const confirmDelete = () => {
    showDeleteModal.value = true
  }

  const deleteProperty = async () => {
    try {
      deleting.value = true
      
      const propertyId = getPropertyId()
      await propertyStore.deleteProperty(propertyId)
      
      // Redirect to property list
      router.push('/property')
      
    } catch (err) {
      console.error('Error deleting property:', err)
    } finally {
      deleting.value = false
      showDeleteModal.value = false
    }
  }

  // Room functions
  const bookRoom = async (roomId: string) => {
    try {
      console.log('🎯 === BOOK ROOM CALLED ===')
      console.log('📍 Room ID:', roomId)
      console.log('📍 Room ID type:', typeof roomId)
      console.log('📍 Room ID length:', roomId?.length)
      console.log('📍 Current route:', route.fullPath)

      // ✅ Validate room ID dengan detail
      if (!roomId) {
        console.error('❌ Room ID is null/undefined:', roomId)
        throw new Error('Room ID is required')
      }

      if (typeof roomId !== 'string') {
        console.error('❌ Room ID is not string:', typeof roomId, roomId)
        throw new Error('Room ID must be a string')
      }

      if (roomId.trim() === '') {
        console.error('❌ Room ID is empty string:', `"${roomId}"`)
        throw new Error('Room ID cannot be empty')
      }

      const trimmedRoomId = roomId.trim()
      console.log('✅ Validated room ID:', trimmedRoomId)

      // Show loading toast
      const loadingToast = toast.loading('Preparing booking form...', {
        description: `Setting up booking for room ${trimmedRoomId}`
      })

      // Simulate some processing
      await new Promise(resolve => setTimeout(resolve, 500))

      // Dismiss loading toast
      toast.dismiss(loadingToast)

      // ✅ Navigate dengan room ID yang sudah validated
      const targetPath = `/bookings/create/${trimmedRoomId}`
      console.log('🚀 Navigating to:', targetPath)

      // Show success toast dengan room ID yang benar
      toast.success('Opening Booking Form! 🎯', {
        description: `Pre-filled form for room ${trimmedRoomId}`,
      })

      console.log('📍 About to navigate...')
      await router.push(targetPath)
      console.log('✅ Navigation completed')

    } catch (error) {
      console.error('❌ === BOOK ROOM FAILED ===')
      console.error('❌ Error details:', error)
      
      toast.error('Failed to Open Booking Form', {
        description: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      })
    }
  }

  // ✅ Enhanced maintenance methods with detailed toast
  const openMaintenanceModal = (roomId: string) => {
    console.log('🔧 Opening maintenance modal for room:', roomId)
    selectedRoomId.value = roomId
    showMaintenanceModal.value = true

    // ✅ Info toast when opening modal
    toast.info('Maintenance Modal Opened 🔧', {
      description: `Setting up maintenance schedule for room ${roomId}`
    })
  }

  const closeMaintenanceModal = () => {
    console.log('🔧 Closing maintenance modal')
    showMaintenanceModal.value = false
    selectedRoomId.value = ''

    // ✅ Info toast when closing modal (optional)
    toast.info('Maintenance Setup Cancelled', {
      description: 'Maintenance modal has been closed'
    })
  }

  const handleMaintenanceSubmit = async (maintenanceData: CreateRoomMaintenanceRequest) => {
    try {
      console.log('🔧 Handling maintenance submission:', maintenanceData)
      
      // ✅ Show custom loading toast for maintenance
      const loadingToast = toast.loading('Creating Maintenance Schedule...', {
        description: `Setting up maintenance for room ${maintenanceData.roomId}`
      })

      // Create room maintenance via store (this will also show its own toast)
      await roomStore.createRoomMaintenance(maintenanceData)
      
      // Dismiss loading toast
      toast.dismiss(loadingToast)

      console.log('✅ Room maintenance created successfully')
      
      // Close modal
      closeMaintenanceModal()
      
      // ✅ Additional success toast for UI context
      toast.success('Refreshing Room Data...', {
        description: 'Updating room availability status'
      })
      
      // Refresh property data to show updated room status
      await fetchPropertyDetail()
      
      // ✅ Final confirmation toast
      toast.success('Room Status Updated! ✅', {
        description: `Room ${maintenanceData.roomId} is now scheduled for maintenance`
      })
      
    } catch (error) {
      console.error('❌ Error creating room maintenance:', error)
      // Error toast is already handled by the store
      
      // ✅ Additional context toast for UI
      toast.error('Maintenance Setup Failed', {
        description: 'Please check the details and try again'
      })
    }
  }

  // Utility functions
  const getProvinceName = (provinceInt: number): string => {
    return provinceStore.getProvinceNameByInteger(provinceInt)
  }

  const getAvailableRooms = (rooms: RoomForProperty[]): number => {
    if (!rooms || !Array.isArray(rooms)) {
      console.log('No rooms or invalid rooms array:', rooms)
      return 0
    }
    
    const availableCount = rooms.filter(room => room.status === 1).length
    console.log('Available rooms count:', availableCount, 'from total:', rooms.length)
    
    return availableCount
  }

  const getRoomStatusClass = (status: number): string => {
    console.log('Room status:', status)
    return status === 1 
      ? 'bg-green-100 text-green-800'  // Available
      : 'bg-red-100 text-red-800'      // Not available
  }

  const getRoomStatusText = (status: number): string => {
    console.log('Room status text for status:', status)
    
    // Optional: Show toast when checking maintenance status
    if (status === 0) {
      // This could be called too frequently, so maybe remove or add throttling
      // toast.warning('Room Under Maintenance', {
      //   description: 'This room is currently not available',
      //   duration: 2000
      // })
    }
    
    return status === 1 ? 'Available' : 'Not available'
  }

  // ✅ Add date validation function
  const validateDates = () => {
    dateValidationError.value = ''
    
    if (!dateFilters.value.checkIn || !dateFilters.value.checkOut) {
      return
    }
    
    const checkIn = new Date(dateFilters.value.checkIn)
    const checkOut = new Date(dateFilters.value.checkOut)
    const now = new Date()
    
    if (checkIn < now) {
      dateValidationError.value = 'Check-in date cannot be in the past'
      return
    }
    
    if (checkOut <= checkIn) {
      dateValidationError.value = 'Check-out date must be after check-in date'
      return
    }
    
    const daysDiff = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
    if (daysDiff > 30) {
      dateValidationError.value = 'Maximum stay is 30 days'
      return
    }
  }

  // Load provinces and property detail on mount
  onMounted(async () => {
    // Load provinces first
    try {
      await provinceStore.fetchProvinces()
    } catch (err) {
      console.warn('⚠️ Failed to load provinces from API, using fallback data')
    }
    
    // Then load property detail
    fetchPropertyDetail()
  })
  </script>

  <style scoped>
  /* Additional custom styles if needed */
  </style>