import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import { useNavigate, useParams } from 'react-router-dom';
import { frCustomeErrorNotify, updateNotify } from '@mbs-dev/react-helpers';
import { apiUrl } from '../../helpers/Helpers';
import SubmitButton from '../../components/SubmitButton/SubmitButton';
import CardHeader from '../../components/CardHeader';
import useApiRequest from '@mbs-dev/api-request';
import { sliderSchema } from '../../helpers/validation/YupSchema';

const UpdateSlider: React.FC = () => {
  const { id } = useParams();
  const { apiRequest } = useApiRequest();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState({ title: '', pricelivery: '' });

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/deliveries/${id}.json`,
        method: 'GET',
      });

      if (response.status === 200) {
        setInitialValues({
          title: response.data.title,
          pricelivery: response.data.pricelivery.toString(), // Convert to string
        });
      } else {
        frCustomeErrorNotify();
      }
    } catch {
      frCustomeErrorNotify();
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formik = useFormik({
    initialValues,
    validationSchema: sliderSchema(),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
    
        // Create an updatedValues object with the updated fields and updatedAt
        const updatedValues = {
          ...values,
          pricelivery: parseFloat(values.pricelivery),
          updatedAt: new Date().toISOString(), // Set updatedAt here
        };
    
        const jsonData = JSON.stringify(updatedValues);
    
        const response = await apiRequest({
          route: `${apiUrl}/deliveries/${id}`,
          method: 'PUT',
          data: jsonData,
          headers: {
            'Content-Type': 'application/json',
          },
        });
    
        if (response.status === 200) {
          setIsLoading(false);
          navigate('/delivery/delivery-list');
          updateNotify('Slider');
        }
      } catch {
        frCustomeErrorNotify();
        setIsLoading(false);
      }
    },
  });

  useEffect(() => {
    if (initialValues.title !== '' && initialValues.pricelivery !== '') {
      formik.setValues(initialValues);
    }
  }, [initialValues]);

  const { handleChange, handleBlur, handleSubmit, values } = formik;

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='slider' label='Modifier Un Livraison' />

      <div id='slider' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Title</label>
                <input
                  type='text'
                  name='title'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Title'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.title}
                />
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Prix livraison</label>
                <input
                  type='number'
                  name='pricelivery'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Prix'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.pricelivery}
                />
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

export default UpdateSlider;
