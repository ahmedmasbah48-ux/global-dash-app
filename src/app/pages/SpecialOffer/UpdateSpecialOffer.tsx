import {useState, useEffect} from 'react'
import {useFormik} from 'formik'
import {useNavigate, useParams} from 'react-router-dom'
import {frCustomeErrorNotify, updateNotify} from '@mbs-dev/react-helpers'
import {apiUrl, specialOffersImgUrl} from '../../helpers/Helpers'
import {initSpecialOffer} from '../../helpers/validation/FormikHelper'
import {specialOfferSchema} from '../../helpers/validation/YupSchema'
import useApiRequest from '@mbs-dev/api-request'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'

const UpdateSpecialOffer: React.FC = () => {
  const {id} = useParams()
  const {apiRequest} = useApiRequest()
  const [newImage, setNewImage] = useState<File | null>(null)
  const [isloading, setIsLoading] = useState(false)
  const [isloadingProduct, setIsLoadingProduct] = useState(false)
  const navigate = useNavigate()

  const fetchData = async () => {
    try {
      setIsLoadingProduct(true)
      const response = await apiRequest({
        route: `${apiUrl}/special_offers/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        await setValues({
          title: response.data.title,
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


  const formik = useFormik({
    initialValues: initSpecialOffer,
    validationSchema: specialOfferSchema(true),
    onSubmit: async (values, {resetForm}) => {
      try {
        setIsLoading(true)
        const formData = new FormData()

        formData.append('title', values.title) // Update title
        if (newImage) {
          formData.append('imageFile', newImage) // Update image file
        }

        const response = await apiRequest({
          route: `${apiUrl}/update-special-offer/${id}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          setIsLoading(false)
          navigate('/blog/blog-list')
          updateNotify('Offre spéciale')
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }

      resetForm()
    },
  })

  const {values, handleChange, handleBlur, handleSubmit, setValues} = formik

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImage(e.target.files[0])
    }
  }

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='offer' label='Modifier Un Offre spéciale' />

      <div id='offer' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Title</label>
                <input
                  type='text'
                  name='title'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Title'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.title}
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
                      src={`${specialOffersImgUrl}/${values.image}`}
                      className='w-100 shadow'
                      alt=''
                    />
                  </div>
                </div>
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

export default UpdateSpecialOffer
