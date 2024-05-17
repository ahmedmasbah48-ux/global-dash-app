import { useEffect, useState, ChangeEvent } from 'react';
import { useFormik } from 'formik';
import { apiUrl ,languagesImgUrl } from '../../helpers/Helpers';
import { updateNotify, frCustomeErrorNotify } from '@mbs-dev/react-helpers';
import { initLanguage } from '../../helpers/validation/FormikHelper';
import { languageSchema } from '../../helpers/validation/YupSchema';
import SubmitButton from '../../components/SubmitButton/SubmitButton';
import useApiRequest from '@mbs-dev/api-request';
import CardHeader from '../../components/CardHeader';
import { useNavigate, useParams } from 'react-router-dom';

const UpdatePromotion = () => {
  interface FormValues {
    label: string;
    image?: File;
  }

  const [isLoading, setIsLoading] = useState(false);
  const { apiRequest } = useApiRequest();
  const { id } = useParams();
  const navigate = useNavigate();
  const [newImage, setNewImage] = useState<File | null>(null)

  const fetchData = async () => {
    try {
      
      const response = await apiRequest({
        route: `${apiUrl}/languages/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        await setValues({
          label: response.data.label,
          image: response.data.image,
        })

      } else {
        frCustomeErrorNotify()
       
      }
    } catch {
      frCustomeErrorNotify()
      
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const formik = useFormik<FormValues>({
    initialValues: initLanguage,
    validationSchema: languageSchema,
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        const formData = new FormData();

        formData.append('label', values.label);
        if (newImage) {
          formData.append('imageFile', newImage);
        }

        const response = await apiRequest({
          route: `${apiUrl}/update-language/${id}`,
          method: 'POST',
          data: formData,
        });

        if (response.status === 200) {
          setIsLoading(false);
          navigate('/language/language-list');
          updateNotify('Language');
        }
      } catch (error) {
        frCustomeErrorNotify();
        setIsLoading(false);
      }
    },
  });
  const {values, handleChange, handleBlur, handleSubmit, setValues} = formik

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImage(e.target.files[0]);
    }
  };

  

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='promotion' label='Modifier Language' />

      <div id='promotion' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Label</label>
                <input
                  type='text'
                  name='label'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='label'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.label}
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
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                  Nouveau Image
                </label>
                <input
                  type='file'
                  name='image'
                  accept='.png, .jpg, .jpeg, .webp'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={handleImageChange}
                />

                {newImage ? (
                  <div className='d-flex align-items-center'>
                    <div className='symbol symbol-70px'>
                      <img
                        src={URL.createObjectURL(newImage)}
                        alt=''
                        className='w-100 shadow mt-2'
                      />
                    </div>
                  </div>
                ) : (
                  ''
                )}
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                  Ancienne image
                </label>

                <div className='d-flex align-items-center'>
                  <div className='symbol symbol-70px'>
                    <img
                      src={`${languagesImgUrl}/${values.image}`}
                      className='w-100 shadow'
                      alt=''
                    />
                  </div>
                </div>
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

export default UpdatePromotion;
