import {setBybitTokensData, setContactFormData} from './reducer';

import {AppDispatch} from 'store/types';
import {TContainer} from '../../app/';
import {TFormData} from 'types/main';
import {TContactFormData} from './types';

export const getContactFormData =
  (formData: TFormData) =>
  (dispatch: AppDispatch, _: any, {appContainer}: TContainer) => {
    appContainer.sendContactForm({
      payload: formData,
      onSuccess: (data: TContactFormData) => {
        dispatch(setContactFormData(data));
      },
    });
  };

export const getBybitTokensData =
  () =>
  (dispatch: AppDispatch, _: any, {appContainer}: TContainer) => {
    appContainer.getBybitTokens({
      onSuccess: (data: any) => {
        console.log(data, 'BYBIT data from response');

        const symbols = (data.result.list as Array<{symbol: string}>)
          .map((item) => item.symbol)
          .map((symbol) => `BYBIT:${symbol}.P`);
        console.log(symbols.join(', '));

        const blob = new Blob([symbols.join('\n')], {type: 'text/plain'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'actual-list-bybit.txt';
        a.click();
        URL.revokeObjectURL(url);

        dispatch(setBybitTokensData(data));
      },
    });
  };
