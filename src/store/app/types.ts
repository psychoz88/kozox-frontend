import {TDeviceType} from 'types/main';

export type TContactFormData = {
  ok?: boolean;
  error?: boolean;
};

export type IAppReducer = {
  deviceType: TDeviceType;
  contactFormData: TContactFormData;
  bybitTokensData: any;
};
