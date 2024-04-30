import {useState} from 'react'
import {useFormik} from 'formik'
import {postNotify, frCustomeErrorNotify} from '@mbs-dev/react-helpers'
import {initSlider} from '../../helpers/validation/FormikHelper'
import {sliderSchema} from '../../helpers/validation/YupSchema'
import {apiUrl} from '../../helpers/Helpers'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'
import useApiRequest from '@mbs-dev/api-request'

const AddSlider: React.FC = () => {
  const [isloading, setIsLoading] = useState(false)
  const {apiRequest} = useApiRequest()

  const formik = useFormik({
    initialValues: initSlider,
    validationSchema: sliderSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const priceliveryNumber = parseFloat(values.pricelivery);
        if (isNaN(priceliveryNumber)) {
          throw new Error('Pricelivery must be a valid number');
        }
        const valuesToSend = {
          ...values,
          pricelivery: priceliveryNumber,
          createdAt: new Date().toISOString(), // Set createdAt here
        };
        const response = await apiRequest({
          route: `${apiUrl}/deliveries`,
          method: 'POST',
          data: JSON.stringify(valuesToSend),
          headers: {
            'Content-Type': 'application/json',
          },
        });
        if (response.status === 201) {
          postNotify('Slider');
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.detail || 'An error occurred';
        frCustomeErrorNotify();
      } finally {
        setIsLoading(false);
      }
    },
  })

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='slider' label='Ajouter Livraison' />

      <div id='slider' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Title</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Title'
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Prix livraison</label>
                <input
                  type='number'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Prix'
                  {...formik.getFieldProps('pricelivery')}
                />
                {formik.touched.pricelivery && formik.errors.pricelivery && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.pricelivery}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddSlider
