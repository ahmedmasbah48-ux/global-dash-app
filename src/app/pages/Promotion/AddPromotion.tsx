import { useEffect, useState, ChangeEvent } from 'react';
import { useFormik } from 'formik';
import { postNotify, frCustomeErrorNotify } from '@mbs-dev/react-helpers';
import { languageSchema } from '../../helpers/validation/YupSchema';
import { apiUrl } from '../../helpers/Helpers';
import Select from 'react-select';
import makeAnimated from 'react-select/animated';
import SubmitButton from '../../components/SubmitButton/SubmitButton';
import useApiRequest from '@mbs-dev/api-request';
import CardHeader from '../../components/CardHeader';
import { initLanguage } from '../../helpers/validation/FormikHelper';
import { compressAndAppendImage } from '@mbs-dev/react-image-compressor';

interface FormValues {
  label: string;
  image?: File; // Define image as an optional property
}

const AddPromotion = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { apiRequest } = useApiRequest();

  const formik = useFormik<FormValues>({
    initialValues: initLanguage,
    validationSchema: languageSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      const formData = new FormData();

      formData.append('label', values.label);
      if (values.image) {
        await compressAndAppendImage(values.image, formData, 'imageFile', 0.4);
      }

      try {
        const response = await apiRequest({
          route: `${apiUrl}/languages`,
          method: 'POST',
          data: formData,
        });

        if (response.status === 201) {
          postNotify('Language');
          setIsLoading(false);
        }
      } catch {
        frCustomeErrorNotify();
        setIsLoading(false);
      }
    },
  });

  const { touched, errors, values, handleChange, handleBlur, handleSubmit } = formik;

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='promotion' label='Ajouter Une Language' />

      <div id='promotion' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Label</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Label'
                  {...formik.getFieldProps('label')}
                />
                {formik.touched.label && formik.errors.label && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.label}</div>
                  </div>
                )}
              </div>
            </div>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Image</label>
                <input
                  type='file'
                  name='image'
                  accept='.png, .jpg, .jpeg, .webp'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  required
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('image', e.target.files[0]);
                    }
                  }}
                />
                {formik.touched.image && formik.errors.image && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.image}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isLoading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPromotion;
