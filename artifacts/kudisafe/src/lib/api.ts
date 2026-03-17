/**
 * API interceptors and custom fetch functions for multipart/form-data endpoints
 * that Orval doesn't handle natively.
 */

export const setupFetchInterceptor = () => {
  const originalFetch = window.fetch;
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const token = localStorage.getItem("kudisafe_access");
    const headers = new Headers(init?.headers);

    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await originalFetch(input, {
      ...init,
      headers,
    });

    if (response.status === 401 && !input.toString().includes("/auth/login")) {
      // Basic 401 handling - clear tokens and force login
      localStorage.removeItem("kudisafe_access");
      localStorage.removeItem("kudisafe_refresh");
      window.location.href = "/login";
    }

    return response;
  };
};

export const uploadFile = async (data: { file: File; vaultId?: number | null; selfDestructDays?: number | null }) => {
  const formData = new FormData();
  formData.append("file", data.file);
  if (data.vaultId) formData.append("vaultId", data.vaultId.toString());
  if (data.selfDestructDays) formData.append("selfDestructDays", data.selfDestructDays.toString());

  const res = await fetch("/api/files", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to upload file");
  }
  return res.json();
};

export const submitKyc = async (data: {
  fullName: string;
  dateOfBirth: string;
  idType: string;
  idDocument: File;
  selfie: File;
}) => {
  const formData = new FormData();
  formData.append("fullName", data.fullName);
  formData.append("dateOfBirth", data.dateOfBirth);
  formData.append("idType", data.idType);
  formData.append("idDocument", data.idDocument);
  formData.append("selfie", data.selfie);

  const res = await fetch("/api/kyc", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to submit KYC");
  }
  return res.json();
};
