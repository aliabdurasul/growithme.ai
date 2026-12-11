/**
 * @nexora/api-client
 * Typed API client for NEXORA.
 * Platform-agnostic HTTP adapter pattern.
 */

// HTTP Client Interface (platform-specific implementations provide this)
export interface IHttpClient {
  request<T>(
    method: "GET" | "POST" | "PATCH" | "DELETE",
    url: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<T>;
}

// API Client
export class ApiClient {
  constructor(
    private http: IHttpClient,
    private baseUrl: string,
    private getAuthToken?: () => string | null
  ) {}

  private async request<T>(
    method: "GET" | "POST" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
    headers: Record<string, string> = {}
  ): Promise<T> {
    const token = this.getAuthToken?.();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return this.http.request(method, `${this.baseUrl}${path}`, body, headers);
  }

  // Businesses
  async listBusinesses() {
    return this.request<{ data: any[] }>("GET", "/api/v1/businesses");
  }

  async createBusiness(body: any) {
    return this.request<{ data: any }>("POST", "/api/v1/businesses", body);
  }

  async getBusiness(id: string) {
    return this.request<{ data: any }>("GET", `/api/v1/businesses/${id}`);
  }

  async updateBusiness(id: string, body: any) {
    return this.request<{ data: any }>("PATCH", `/api/v1/businesses/${id}`, body);
  }

  // Products
  async listProducts(businessId: string) {
    return this.request<{ data: any[] }>("GET", `/api/v1/products?businessId=${businessId}`);
  }

  async createProduct(body: any) {
    return this.request<{ data: any }>("POST", "/api/v1/products", body);
  }

  // Content Projects
  async listContentProjects() {
    return this.request<{ data: any[] }>("GET", "/api/v1/content-projects");
  }

  async createContentProject(body: any) {
    return this.request<{ data: any }>("POST", "/api/v1/content-projects", body);
  }

  async getContentProject(id: string) {
    return this.request<{ data: any }>("GET", `/api/v1/content-projects/${id}`);
  }

  async generateVideo(id: string) {
    return this.request<{ data: any }>("POST", `/api/v1/content-projects/${id}/generate-video`);
  }

  // Social
  async listSocialAccounts() {
    return this.request<{ data: any[] }>("GET", "/api/v1/social/accounts");
  }

  async connectSocial(body: any) {
    return this.request<{ data: any }>("POST", "/api/v1/social/connect", body);
  }

  // Publishing
  async publish(body: any, idempotencyKey: string) {
    return this.request<{ data: any }>("POST", "/api/v1/publishing", body, {
      "Idempotency-Key": idempotencyKey,
    });
  }

  async getPublishingResults() {
    return this.request<{ data: any[] }>("GET", "/api/v1/publishing");
  }
}
