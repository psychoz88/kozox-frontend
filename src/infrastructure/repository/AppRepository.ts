import {ApiType, IApi} from 'infrastructure/common/apiService';
import {TFormData} from 'types/main';

const appRepository = (api: IApi) => ({
  sendContactForm: async ({name, email, note, website}: TFormData) => {
    try {
      const response = await api.add(ApiType.Internal, 'contact', {
        name,
        email,
        note,
        website,
      });
      return response?.ok ? {ok: true} : {error: true};
    } catch {
      return {error: true};
    }
  },
  getBybitTokens: async () => {
    try {
      return await api.get(
        ApiType.Bybit,
        `v5/market/instruments-info?category=linear`,
      );
    } catch {
      return {error: true};
    }
  },
});

export default appRepository;
