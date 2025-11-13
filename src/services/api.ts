// API Service for Python Backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  success?: boolean;
  message?: string;
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      const payload = await response.json();

      if (!response.ok) {
        return {
          error: (payload && (payload.error || payload.message)) || 'An error occurred',
          success: false,
        };
      }

      // Normalize mixed backend response shapes:
      // - Some endpoints return { success, data, message }
      // - Others return the array/object directly
      let normalized: ApiResponse<T>;
      if (payload && typeof payload === 'object' && 'success' in payload && ('data' in payload || 'error' in payload || 'message' in payload)) {
        normalized = {
          success: (payload as any).success ?? true,
          data: (payload as any).data as T,
          error: (payload as any).error,
          message: (payload as any).message,
        };
      } else {
        normalized = {
          success: true,
          data: payload as T,
        };
      }

      return normalized;
    } catch (error) {
      console.error('API request error:', error);
      return {
        error: error instanceof Error ? error.message : 'Network error',
        success: false,
      };
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Authentication
  async login(username: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async requestPasswordReset(identifier: string) {
    return this.request('/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    });
  }

  async confirmPasswordReset(token: string, newPassword: string) {
    return this.request('/auth/password-reset/confirm', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  }


  // Personal Details
  async getPersonalDetails(userId?: number) {
    const query = userId ? `?user_id=${userId}` : '';
    return this.request(`/personal-details${query}`);
  }

  async getPersonalDetail(id: number) {
    return this.request(`/personal-details/${id}`);
  }

  async createPersonalDetail(data: any) {
    return this.request('/personal-details', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePersonalDetail(id: number, data: any) {
    return this.request(`/personal-details/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePersonalDetail(id: number) {
    return this.request(`/personal-details/${id}`, {
      method: 'DELETE',
    });
  }

  // Indicators
  async getIndicators() {
    return this.request('/indicators');
  }

  async createIndicator(data: any) {
    return this.request('/indicators', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateIndicator(id: number, data: any) {
    return this.request(`/indicators/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteIndicator(id: number) {
    return this.request(`/indicators/${id}`, {
      method: 'DELETE',
    });
  }

  // Life Stages
  async getLifeStages() {
    return this.request('/life-stages');
  }

  async createLifeStage(data: any) {
    return this.request('/life-stages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateLifeStage(id: number, data: any) {
    return this.request(`/life-stages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteLifeStage(id: number) {
    return this.request(`/life-stages/${id}`, {
      method: 'DELETE',
    });
  }

  // Attribution Forms
  async getAttributionForms() {
    return this.request('/attribution-forms');
  }

  async createAttributionForm(data: any) {
    return this.request('/attribution-forms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Dashboard
  async getDashboardStats() {
    return this.request('/dashboard/stats');
  }

  // Users
  async getUsers() {
    return this.request('/users');
  }

  async getUser(id: number) {
    return this.request(`/users/${id}`);
  }

  async createUser(data: any) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id: number, data: any) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleUserStatus(id: number, isActive: boolean) {
    return this.request(`/users/${id}/toggle-status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async deleteUser(id: number) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Roles
  async getRoles() {
    return this.request('/roles');
  }

  async getRole(id: number) {
    return this.request(`/roles/${id}`);
  }

  async createRole(data: any) {
    return this.request('/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRole(id: number, data: any) {
    return this.request(`/roles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleRoleStatus(id: number, isActive: boolean) {
    return this.request(`/roles/${id}/toggle-status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async deleteRole(id: number) {
    return this.request(`/roles/${id}`, {
      method: 'DELETE',
    });
  }

  // Life Stages
  async getLifeStages() {
    return this.request('/life-stages');
  }

  async getLifeStagesDropdown() {
    return this.request('/life-stages/dropdown');
  }

  async getLifeStage(id: number) {
    return this.request(`/life-stages/${id}`);
  }

  async createLifeStage(data: any) {
    return this.request('/life-stages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateLifeStage(id: number, data: any) {
    return this.request(`/life-stages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleLifeStageStatus(id: number, isActive: boolean) {
    return this.request(`/life-stages/${id}/toggle-status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async deleteLifeStage(id: number) {
    return this.request(`/life-stages/${id}`, {
      method: 'DELETE',
    });
  }

  // Indicators
  async getIndicators() {
    return this.request('/indicators');
  }

  async getIndicatorsDropdown() {
    return this.request('/indicators/dropdown');
  }

  async getIndicator(id: number) {
    return this.request(`/indicators/${id}`);
  }

  async createIndicator(data: any) {
    return this.request('/indicators', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateIndicator(id: number, data: any) {
    return this.request(`/indicators/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleIndicatorStatus(id: number, isActive: boolean) {
    return this.request(`/indicators/${id}/toggle-status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async deleteIndicator(id: number) {
    return this.request(`/indicators/${id}`, {
      method: 'DELETE',
    });
  }

  // Life Stage Details
  async getLifeStageDetails() {
    return this.request('/life-stage-details');
  }

  async getLifeStageDetailsDropdown() {
    return this.request('/life-stage-details/dropdown');
  }

  async getLifeStageDetail(id: number) {
    return this.request(`/life-stage-details/${id}`);
  }

  async createLifeStageDetail(data: any) {
    return this.request('/life-stage-details', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateLifeStageDetail(id: number, data: any) {
    return this.request(`/life-stage-details/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleLifeStageDetailStatus(id: number, isActive: boolean) {
    return this.request(`/life-stage-details/${id}/toggle-status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async deleteLifeStageDetail(id: number) {
    return this.request(`/life-stage-details/${id}`, {
      method: 'DELETE',
    });
  }

  // Detailed Indicators
  async getDetailedIndicators() {
    return this.request('/detailed-indicators');
  }

  async getDetailedIndicator(id: number) {
    return this.request(`/detailed-indicators/${id}`);
  }

  async createDetailedIndicator(data: any) {
    return this.request('/detailed-indicators', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDetailedIndicator(id: number, data: any) {
    return this.request(`/detailed-indicators/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async toggleDetailedIndicatorStatus(id: number, isActive: boolean) {
    return this.request(`/detailed-indicators/${id}/toggle-status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async deleteDetailedIndicator(id: number) {
    return this.request(`/detailed-indicators/${id}`, {
      method: 'DELETE',
    });
  }
}

// Export singleton instance
export const api = new ApiService();
export default api;

